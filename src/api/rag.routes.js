/**
 * RAG Backend Routes
 * Complete implementation of RAG functionality for MongoDB Atlas Vector Search
 * 
 * Includes:
 * - Vector embeddings (Mistral, OpenAI, Cohere)
 * - Hybrid search (BM25 + Vector)
 * - Query preprocessing (abbreviations, synonyms)
 * - LLM reranking and summarization (Groq)
 */

import express from 'express';
import { MongoClient } from 'mongodb';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import dns from 'dns';
import dotenv from 'dotenv';
import { generateEmbedding, generateBatchEmbeddings } from '../utils/embeddings/embeddingClient.js';
import { rerankDocuments, summarizeResults } from '../utils/groq/groqClient.js';
import { preprocessQuery, analyzeQuery } from '../utils/query-preprocessing/queryPreprocessor.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config();

// Fix DNS resolution
dns.setServers(['8.8.8.8', '8.8.4.4']);

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ storage });

// ======================== In-Memory Job Tracking ========================

const jobs = new Map();

function createJob(files) {
  const jobId = `job-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  jobs.set(jobId, {
    id: jobId,
    files,
    status: 'in-progress',
    progress: 0,
    total: files.length,
    results: [],
    startTime: new Date(),
    currentFile: null
  });
  return jobId;
}

function updateJob(jobId, updates) {
  const job = jobs.get(jobId);
  if (job) {
    Object.assign(job, updates);
    jobs.set(jobId, job);
  }
}

function getJob(jobId) {
  return jobs.get(jobId);
}

// Clean up old jobs (older than 1 hour)
setInterval(() => {
  const oneHourAgo = Date.now() - 60 * 60 * 1000;
  for (const [jobId, job] of jobs.entries()) {
    if (new Date(job.startTime).getTime() < oneHourAgo) {
      jobs.delete(jobId);
    }
  }
}, 10 * 60 * 1000);

// ======================== Validation Helpers ========================

async function validateDbCollectionIndex(client, dbName, collectionName, indexName, requireDocuments = false) {
  try {
    let dbExists = false;
    try {
      const admin = client.db().admin();
      const dbs = await admin.listDatabases();
      dbExists = dbs.databases.some(d => d.name === dbName);
    } catch (err) {
      console.warn('⚠️ listDatabases failed (permissions?), falling back to collection check:', err.message);
      dbExists = true;
    }

    if (!dbExists) {
      return { ok: false, error: `Database '${dbName}' not found` };
    }

    const db = client.db(dbName);
    const collections = await db.listCollections({ name: collectionName }).toArray();
    if (!collections || collections.length === 0) {
      return { ok: false, error: `Collection '${collectionName}' not found in database '${dbName}'` };
    }

    if (requireDocuments) {
      const count = await db.collection(collectionName).countDocuments();
      if (count === 0) {
        return { ok: false, error: `No documents found in collection '${collectionName}'. Please create embeddings first.` };
      }
    }

    if (indexName) {
      try {
        const collection = db.collection(collectionName);
        const indexes = await collection.listSearchIndexes().toArray();
        if (!indexes || !Array.isArray(indexes)) {
          return { ok: false, error: `Unable to verify search indexes for collection '${collectionName}'.` };
        }
        const found = indexes.some(idx => idx.name === indexName);
        if (!found) {
          return { ok: false, error: `Search index '${indexName}' not found for collection '${collectionName}'` };
        }
      } catch (err) {
        return { ok: false, error: `Could not verify search index '${indexName}': ${err.message}` };
      }
    }

    return { ok: true };
  } catch (err) {
    return { ok: false, error: `Validation failed: ${err.message}` };
  }
}

// ======================== Health & Status ========================

/**
 * Health check
 */
router.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'RAG backend is running', timestamp: new Date() });
});

/**
 * Get active jobs
 */
router.get('/jobs/active', (req, res) => {
  const activeJobs = Array.from(jobs.values()).filter(job => job.status === 'in-progress');
  res.json({ jobs: activeJobs });
});

/**
 * Get job status
 */
router.get('/jobs/:jobId', (req, res) => {
  const job = getJob(req.params.jobId);
  if (!job) {
    return res.status(404).json({ error: 'Job not found' });
  }
  res.json(job);
});

// ======================== Query Preprocessing ========================

router.post('/search/preprocess', async (req, res) => {
  try {
    const { query, options = {} } = req.body;
    
    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    const result = preprocessQuery(query, {
      enableAbbreviations: options.enableAbbreviations !== false,
      enableSynonyms: options.enableSynonyms !== false,
      maxSynonymVariations: options.maxSynonymVariations || 5,
      customAbbreviations: options.customAbbreviations || {},
      customSynonyms: options.customSynonyms || {},
      smartExpansion: options.smartExpansion || false,
      preserveTestCaseIds: options.preserveTestCaseIds !== false
    });

    res.json(result);
  } catch (error) {
    console.error('Preprocessing error:', error);
    res.status(500).json({ 
      error: 'Failed to preprocess query', 
      details: error.message 
    });
  }
});

router.post('/search/analyze', async (req, res) => {
  try {
    const { query } = req.body;
    
    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    const analysis = analyzeQuery(query);
    res.json(analysis);
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ 
      error: 'Failed to analyze query', 
      details: error.message 
    });
  }
});

// ======================== Deduplication ========================

router.post('/search/deduplicate', async (req, res) => {
  try {
    const { results, threshold = 0.85 } = req.body;
    
    if (!results || !Array.isArray(results)) {
      return res.status(400).json({ error: 'Results array is required' });
    }

    const deduplicated = [];
    const duplicates = [];
    const seenTitles = new Map();

    for (const result of results) {
      const title = result.title?.toLowerCase() || '';
      let isDuplicate = false;
      
      for (const [seenTitle, seenResult] of seenTitles.entries()) {
        const similarity = calculateTextSimilarity(title, seenTitle);
        
        if (similarity >= threshold) {
          isDuplicate = true;
          duplicates.push({
            ...result,
            duplicateOf: seenResult.id,
            similarity: similarity.toFixed(3)
          });
          break;
        }
      }

      if (!isDuplicate) {
        deduplicated.push(result);
        seenTitles.set(title, result);
      }
    }

    res.json({
      original: results,
      deduplicated,
      duplicates,
      stats: {
        originalCount: results.length,
        deduplicatedCount: deduplicated.length,
        duplicatesRemoved: duplicates.length,
        reductionPercentage: ((duplicates.length / results.length) * 100).toFixed(1)
      }
    });
  } catch (error) {
    console.error('Deduplication error:', error);
    res.status(500).json({ 
      error: 'Failed to deduplicate results', 
      details: error.message 
    });
  }
});

// ======================== Search: Hybrid Search (BM25 + Vector) ========================

router.post('/search/hybrid', async (req, res) => {
  try {
    const { 
      query, 
      limit = 10, 
      filters = {},
      bm25Weight = 0.5,
      vectorWeight = 0.5,
      bm25Fields = ['id', 'title', 'description', 'steps', 'expectedResults', 'module']
    } = req.body;
    
    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    console.log(`🔀 Hybrid Search: "${query}"`);

    const mongoClient = new MongoClient(process.env.MONGODB_URI, {
      ssl: true,
      tlsAllowInvalidCertificates: true,
      tlsAllowInvalidHostnames: true,
      serverSelectionTimeoutMS: 30000,
      connectTimeoutMS: 30000,
      socketTimeoutMS: 30000,
    });

    await mongoClient.connect();

    const bm25Validation = await validateDbCollectionIndex(
      mongoClient, 
      process.env.DB_NAME, 
      process.env.COLLECTION_NAME, 
      process.env.BM25_INDEX_NAME,
      true
    );
    
    const vectorValidation = await validateDbCollectionIndex(
      mongoClient, 
      process.env.DB_NAME, 
      process.env.COLLECTION_NAME, 
      process.env.VECTOR_INDEX_NAME,
      true
    );

    if (!bm25Validation.ok) {
      await mongoClient.close();
      return res.status(400).json({ error: `BM25 Index: ${bm25Validation.error}` });
    }

    if (!vectorValidation.ok) {
      await mongoClient.close();
      return res.status(400).json({ error: `Vector Index: ${vectorValidation.error}` });
    }

    const db = mongoClient.db(process.env.DB_NAME);
    const collection = db.collection(process.env.COLLECTION_NAME);

    const searchLimit = parseInt(limit) * 3;
    const bm25StartTime = Date.now();

    // BM25 Search
    const bm25Pipeline = [
      {
        $search: {
          index: process.env.BM25_INDEX_NAME,
          text: {
            query: query,
            path: bm25Fields,
            fuzzy: { maxEdits: 1, prefixLength: 2 }
          }
        }
      },
      { $addFields: { bm25Score: { $meta: "searchScore" } } },
      {
        $project: {
          _id: 1, id: 1, module: 1, title: 1, description: 1, steps: 1,
          expectedResults: 1, priority: 1, risk: 1, automationManual: 1,
          sourceFile: 1, createdAt: 1, bm25Score: 1
        }
      },
      { $limit: searchLimit }
    ];

    const bm25Results = await collection.aggregate(bm25Pipeline).toArray();
    const bm25Time = Date.now() - bm25StartTime;

    // Vector Search
    const vectorStartTime = Date.now();
    const embeddingResult = await generateEmbedding(query, process.env.RETRIEVAL_EMBEDDING_MODEL, process.env.RETRIEVAL_EMBEDDING_PROVIDER);
    
    if (!embeddingResult || !embeddingResult.embedding) {
      throw new Error('Failed to generate embedding for retrieval');
    }

    const queryVector = embeddingResult.embedding;
    const tokens = embeddingResult.usage?.total_tokens || 0;
    const embeddingCost = (tokens / 1000000) * 0.10;
    const vectorNumCandidates = Math.max(searchLimit * 2, 200);

    const vectorPipeline = [
      {
        $vectorSearch: {
          queryVector,
          path: "embedding",
          numCandidates: vectorNumCandidates,
          limit: searchLimit,
          index: process.env.VECTOR_INDEX_NAME
        }
      },
      { $addFields: { vectorScore: { $meta: "vectorSearchScore" } } },
      {
        $project: {
          _id: 1, id: 1, module: 1, title: 1, description: 1, steps: 1,
          expectedResults: 1, priority: 1, risk: 1, automationManual: 1,
          sourceFile: 1, createdAt: 1, vectorScore: 1
        }
      }
    ];

    const vectorResults = await collection.aggregate(vectorPipeline).toArray();
    const vectorTime = Date.now() - vectorStartTime;

    // Normalize and combine scores
    const bm25Scores = bm25Results.map(r => r.bm25Score);
    const bm25Max = Math.max(...bm25Scores, 1);
    const bm25Min = Math.min(...bm25Scores, 0);
    const bm25Range = bm25Max - bm25Min || 1;

    const vectorScores = vectorResults.map(r => r.vectorScore);
    const vectorMax = Math.max(...vectorScores, 1);
    const vectorMin = Math.min(...vectorScores, 0);
    const vectorRange = vectorMax - vectorMin || 1;

    const resultMap = new Map();

    bm25Results.forEach(result => {
      const key = result._id.toString();
      const normalizedScore = (result.bm25Score - bm25Min) / bm25Range;
      resultMap.set(key, {
        ...result,
        bm25ScoreNormalized: normalizedScore,
        vectorScore: 0,
        vectorScoreNormalized: 0,
        hybridScore: normalizedScore * bm25Weight,
        foundIn: 'bm25'
      });
    });

    vectorResults.forEach(result => {
      const key = result._id.toString();
      const normalizedScore = (result.vectorScore - vectorMin) / vectorRange;
      
      if (resultMap.has(key)) {
        const existing = resultMap.get(key);
        existing.vectorScore = result.vectorScore;
        existing.vectorScoreNormalized = normalizedScore;
        existing.hybridScore += normalizedScore * vectorWeight;
        existing.foundIn = 'both';
      } else {
        resultMap.set(key, {
          ...result,
          bm25Score: 0,
          bm25ScoreNormalized: 0,
          vectorScoreNormalized: normalizedScore,
          hybridScore: normalizedScore * vectorWeight,
          foundIn: 'vector'
        });
      }
    });

    let combinedResults = Array.from(resultMap.values());
    combinedResults.sort((a, b) => b.hybridScore - a.hybridScore);

    if (Object.keys(filters).length > 0) {
      combinedResults = combinedResults.filter(result => {
        return Object.entries(filters).every(([key, value]) => {
          if (!value || value === '') return true;
          return result[key] === value;
        });
      });
    }

    const finalResults = combinedResults.slice(0, parseInt(limit));
    await mongoClient.close();

    const totalTime = Date.now() - bm25StartTime;
    const bothCount = finalResults.filter(r => r.foundIn === 'both').length;
    const bm25OnlyCount = finalResults.filter(r => r.foundIn === 'bm25').length;
    const vectorOnlyCount = finalResults.filter(r => r.foundIn === 'vector').length;

    console.log(`✅ Hybrid Search complete: ${finalResults.length} results in ${totalTime}ms`);

    res.json({
      success: true,
      searchType: 'hybrid',
      query,
      filters,
      weights: { bm25: bm25Weight, vector: vectorWeight },
      results: finalResults,
      count: finalResults.length,
      stats: {
        foundInBoth: bothCount,
        foundInBm25Only: bm25OnlyCount,
        foundInVectorOnly: vectorOnlyCount,
        bm25ResultCount: bm25Results.length,
        vectorResultCount: vectorResults.length
      },
      timing: { bm25Time, vectorTime, totalTime },
      cost: embeddingCost,
      tokens: tokens,
      model: embeddingResult?.model || process.env.RETRIEVAL_EMBEDDING_MODEL || 'unknown',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Hybrid Search error:', error);
    res.status(500).json({ 
      error: 'Hybrid search failed', 
      details: error.message 
    });
  }
});

// ======================== Summarization & Reranking ========================

router.post('/search/summarize', async (req, res) => {
  try {
    const { results, summaryType = 'concise', query = '' } = req.body;
    
    if (!results || !Array.isArray(results)) {
      return res.status(400).json({ error: 'Results array is required' });
    }

    if (results.length === 0) {
      return res.json({
        success: true,
        summary: 'No results to summarize',
        summaryType,
        resultCount: 0,
        timestamp: new Date().toISOString()
      });
    }

    if (!process.env.GROQ_API_KEY) {
      throw new Error('GROQ_API_KEY is required for summarization.');
    }

    const searchQuery = query || 'test cases';
    const summary = await summarizeResults(searchQuery, results, {
      style: summaryType === 'detailed' ? 'detailed' : 'concise',
      maxLength: summaryType === 'detailed' ? 1000 : 300,
      includeMetrics: summaryType === 'detailed'
    });

    console.log('✅ Summarization complete');

    res.json({
      success: true,
      summary: summary,
      summaryType,
      resultCount: results.length,
      model: process.env.GROQ_SUMMARIZATION_MODEL || 'llama-3.3-70b-versatile',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Summarization error:', error);
    res.status(500).json({ 
      error: 'Summarization failed', 
      details: error.message 
    });
  }
});

router.post('/search/rerank', async (req, res) => {
  try {
    const { documents, query, topK = 10 } = req.body;
    
    if (!documents || !Array.isArray(documents)) {
      return res.status(400).json({ error: 'Documents array is required' });
    }

    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    if (!process.env.GROQ_API_KEY) {
      throw new Error('GROQ_API_KEY is required for reranking.');
    }

    const reranked = await rerankDocuments(query, documents, topK);
    
    console.log(`✅ Reranking complete: ${reranked.length} results`);

    res.json({
      success: true,
      results: reranked,
      count: reranked.length,
      model: process.env.GROQ_RERANK_MODEL || 'llama-3.2-3b-preview',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Reranking error:', error);
    res.status(500).json({ 
      error: 'Reranking failed', 
      details: error.message 
    });
  }
});

// ======================== Embeddings ========================

router.post('/embeddings/generate', async (req, res) => {
  try {
    const { text } = req.body;
    
    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const result = await generateEmbedding(text);
    
    if (!result || !result.embedding) {
      throw new Error('Failed to generate embedding');
    }

    res.json({
      success: true,
      embedding: result.embedding,
      model: result.model,
      usage: result.usage,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Embedding error:', error);
    res.status(500).json({ 
      error: 'Failed to generate embedding', 
      details: error.message 
    });
  }
});

router.post('/embeddings/batch', async (req, res) => {
  try {
    const { texts } = req.body;
    
    if (!texts || !Array.isArray(texts)) {
      return res.status(400).json({ error: 'Texts array is required' });
    }

    const result = await generateBatchEmbeddings(texts);
    
    if (!result || !result.embeddings) {
      throw new Error('Failed to generate embeddings');
    }

    res.json({
      success: true,
      embeddings: result.embeddings,
      count: result.embeddings.length,
      usage: result.usage,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Batch embedding error:', error);
    res.status(500).json({ 
      error: 'Failed to generate batch embeddings', 
      details: error.message 
    });
  }
});

// ======================== Metadata & Files ========================

router.get('/metadata/distinct', async (req, res) => {
  try {
    console.log('🔍 Fetching distinct metadata values...');
    
    const mongoClient = new MongoClient(process.env.MONGODB_URI, {
      ssl: true,
      tlsAllowInvalidCertificates: true,
      tlsAllowInvalidHostnames: true,
      serverSelectionTimeoutMS: 30000,
      connectTimeoutMS: 30000,
      socketTimeoutMS: 30000,
    });

    await mongoClient.connect();
    console.log('✅ Connected to MongoDB');
    
    const db = mongoClient.db(process.env.DB_NAME);
    const collection = db.collection(process.env.COLLECTION_NAME);

    const count = await collection.countDocuments();
    console.log(`📊 Total documents: ${count}`);

    if (count === 0) {
      await mongoClient.close();
      return res.json({
        success: true,
        metadata: {
          modules: [],
          priorities: [],
          risks: [],
          types: []
        },
        message: 'Collection is empty. Please create embeddings first.'
      });
    }

    const [modules, priorities, risks, types] = await Promise.all([
      collection.distinct('module'),
      collection.distinct('priority'),
      collection.distinct('risk'),
      collection.distinct('automationManual')
    ]);

    await mongoClient.close();

    res.json({
      success: true,
      metadata: {
        modules: (modules || []).filter(Boolean).sort(),
        priorities: (priorities || []).filter(Boolean).sort(),
        risks: (risks || []).filter(Boolean).sort(),
        types: (types || []).filter(Boolean).sort()
      }
    });

  } catch (error) {
    console.error('❌ Error fetching metadata:', error);
    res.status(500).json({ error: 'Failed to fetch metadata', details: error.message });
  }
});

router.get('/files', (req, res) => {
  try {
    const dataPath = path.join(__dirname, '../../src/data');
    if (!fs.existsSync(dataPath)) {
      return res.json({ files: [] });
    }
    
    const files = fs.readdirSync(dataPath)
      .filter(file => file.endsWith('.json'))
      .map(file => {
        const filePath = path.join(dataPath, file);
        const stats = fs.statSync(filePath);
        return {
          name: file,
          size: stats.size,
          modified: stats.mtime,
          type: 'json'
        };
      });
    res.json({ files });
  } catch (error) {
    res.status(500).json({ error: 'Failed to read files', details: error.message });
  }
});

// ======================== Health & Status ========================

router.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'RAG backend is running', timestamp: new Date() });
});

router.get('/jobs/active', (req, res) => {
  const activeJobs = Array.from(jobs.values()).filter(job => job.status === 'in-progress');
  res.json({ jobs: activeJobs });
});

router.get('/jobs/:jobId', (req, res) => {
  const job = getJob(req.params.jobId);
  if (!job) {
    return res.status(404).json({ error: 'Job not found' });
  }
  res.json(job);
});

// ======================== Helper Functions ========================

function calculateTextSimilarity(text1, text2) {
  const words1 = new Set(text1.toLowerCase().split(/\s+/));
  const words2 = new Set(text2.toLowerCase().split(/\s+/));
  
  const intersection = new Set([...words1].filter(x => words2.has(x)));
  const union = new Set([...words1, ...words2]);
  
  return intersection.size / union.size;
}

export default router;

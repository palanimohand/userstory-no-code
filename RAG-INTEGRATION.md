# RAG Backend Integration Guide

This document describes the integration of the `rag-mongo-demo-v7` backend functionality into the `no-code` project.

## Overview

The integration brings powerful RAG (Retrieval-Augmented Generation) capabilities to the no-code platform, including:

- **Vector embeddings** using Mistral, OpenAI, or Cohere
- **Hybrid search** combining BM25 full-text and vector similarity
- **LLM-powered reranking** using Groq
- **Semantic summarization** and Q&A generation
- **Query preprocessing** with abbreviation and synonym expansion
- **MongoDB Atlas Vector Search** integration

## Architecture

### Directory Structure

```
src/
├── api/
│   └── rag.routes.js           # RAG API endpoints
├── utils/
│   ├── embeddings/
│   │   ├── embeddingClient.js      # Multi-provider embedding wrapper
│   │   ├── mistralEmbedding.js     # Mistral AI provider
│   │   ├── openaiEmbedding.js      # OpenAI provider
│   │   └── cohereEmbedding.js      # Cohere provider
│   ├── groq/
│   │   └── groqClient.js           # Groq LLM integration (reranking, summarization, QA)
│   └── query-preprocessing/
│       ├── queryPreprocessor.js    # Main preprocessing pipeline
│       ├── normalizer.js           # Text normalization
│       ├── abbreviationMapper.js   # Abbreviation expansion
│       ├── synonymExpander.js      # Synonym expansion
│       └── dictionaries.js         # Domain-specific abbreviations and synonyms
└── [existing structure...]
```

## API Endpoints

### Health & Status
- `GET /api/rag/health` - Health check
- `GET /api/rag/jobs/active` - Get active processing jobs
- `GET /api/rag/jobs/:jobId` - Get specific job status

### Query Processing
- `POST /api/rag/search/preprocess` - Preprocess query (normalize, expand abbreviations/synonyms)
- `POST /api/rag/search/analyze` - Analyze query without applying transformations

### Metadata & Files
- `GET /api/rag/metadata/distinct` - Get distinct metadata values for filtering
- `GET /api/rag/files` - List available JSON data files

### Embeddings
- `POST /api/rag/embeddings/generate` - Generate single embedding
- `POST /api/rag/embeddings/batch` - Generate batch embeddings

### Search
- `POST /api/rag/search/vector` - Vector similarity search
- `POST /api/rag/search/hybrid` - Hybrid BM25 + Vector search with optional reranking

### Summarization & QA
- `POST /api/rag/summarize` - Summarize search results
- `POST /api/rag/qa/answer` - Generate answers based on retrieved documents

### Data Management
- `POST /api/rag/upload-excel` - Upload and convert Excel files to JSON

## Configuration

### Environment Variables

Add the following to your `.env` file:

```bash
# MongoDB
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority
DB_NAME=your_database_name
COLLECTION_NAME=your_collection_name

# Embedding Provider (choose one)
EMBEDDING_PROVIDER=mistral  # mistral, openai, or cohere
MISTRAL_API_KEY=your_mistral_key
OPENAI_API_KEY=your_openai_key
COHERE_API_KEY=your_cohere_key

# Mistral Configuration
MISTRAL_EMBEDDING_MODEL=mistral-embed
INGEST_EMBEDDING_PROVIDER=mistral
INGEST_EMBEDDING_MODEL=mistral-embed

# Groq Configuration (for reranking and summarization)
GROQ_API_KEY=your_groq_key
GROQ_RERANK_MODEL=llama-3.2-3b-preview
GROQ_SUMMARIZATION_MODEL=llama-3.3-70b-versatile

# Optional: Custom API endpoints
OPENAI_API_BASE=https://api.openai.com/v1
COHERE_API_BASE=https://api.cohere.com/v1
```

## Usage Examples

### 1. Query Preprocessing

```bash
curl -X POST http://localhost:3000/api/rag/search/preprocess \
  -H "Content-Type: application/json" \
  -d '{
    "query": "patient OP registration with OTP verification",
    "options": {
      "enableAbbreviations": true,
      "enableSynonyms": true,
      "maxSynonymVariations": 5
    }
  }'
```

Response:
```json
{
  "original": "patient OP registration with OTP verification",
  "normalized": "patient outpatient registration with one time password verification",
  "abbreviationExpanded": "patient outpatient registration with one time password verification",
  "synonymExpanded": [
    "patient outpatient registration with one time password verification",
    "customer outpatient signup with otp verification",
    "individual outpatient enrollment with credential reset",
    ...
  ]
}
```

### 2. Vector Search

```bash
curl -X POST http://localhost:3000/api/rag/search/vector \
  -H "Content-Type: application/json" \
  -d '{
    "query": "patient registration process",
    "topK": 10,
    "filters": {
      "module": "Authentication",
      "priority": "High"
    }
  }'
```

### 3. Hybrid Search with Reranking

```bash
curl -X POST http://localhost:3000/api/rag/search/hybrid \
  -H "Content-Type: application/json" \
  -d '{
    "query": "verify user login functionality",
    "topK": 10,
    "useReranking": true
  }'
```

### 4. Generate Answer from Retrieved Documents

```bash
curl -X POST http://localhost:3000/api/rag/qa/answer \
  -H "Content-Type: application/json" \
  -d '{
    "query": "What are the steps to register a new patient?",
    "documents": [
      {
        "id": "TC_001",
        "title": "Patient Registration",
        "description": "Steps for patient registration...",
        "steps": "1. Enter patient details 2. Verify OTP 3. Create account"
      }
    ]
  }'
```

## Integration Steps

### 1. Install Dependencies

```bash
npm install
```

This will install all new dependencies including:
- `groq-sdk` - Groq LLM integration
- `@mistralai/mistralai` - Mistral AI embeddings
- `@huggingface/inference` - HuggingFace models
- `axios` - HTTP client
- `multer` - File upload handling
- `xlsx` - Excel file parsing

### 2. Mount RAG Routes

In your main server file (`src/core/server.ts` or appropriate entry point):

```typescript
import ragRoutes from '../api/rag.routes.js';

// Mount RAG routes
app.use('/api/rag', ragRoutes);
```

### 3. Set Up MongoDB

Ensure your MongoDB Atlas cluster has:

1. A database and collection created
2. Vector indexes configured on the embedding field:
   ```json
   {
     "cosmosSearch": true,
     "vector": {
       "dataType": "uint8",
       "dimensions": 1024,
       "similarity": "cosine"
     },
     "m": 4,
     "efConstruction": 400
   }
   ```

3. BM25 indexes configured on text fields:
   ```json
   {
     "lucene": {
       "analyzer_name": "standard",
       "fields": [
         {
           "name": "title",
           "type": "string"
         },
         {
           "name": "description",
           "type": "string"
         },
         {
           "name": "steps",
           "type": "string"
         }
       ]
     }
   }
   ```

### 4. Configure Environment Variables

Set all required environment variables in your `.env` file (see Configuration section above).

### 5. Test Integration

```bash
# Health check
curl http://localhost:3000/api/rag/health

# List metadata
curl http://localhost:3000/api/rag/metadata/distinct
```

## Key Components

### Embedding Client (`src/utils/embeddings/embeddingClient.js`)

Multi-provider abstraction layer supporting:
- **Mistral AI** (default) - `mistral-embed` model, 1024-dimensional embeddings
- **OpenAI** - `text-embedding-3-small` model
- **Cohere** - `embed-english-light-v2.0` model

**Usage:**
```javascript
import { generateEmbedding, generateBatchEmbeddings } from '../embeddings/embeddingClient.js';

// Single embedding
const result = await generateEmbedding("text to embed");

// Batch embeddings
const results = await generateBatchEmbeddings(["text1", "text2"]);
```

### Groq Client (`src/utils/groq/groqClient.js`)

LLM-powered operations:
- `rerankDocuments()` - Semantic reranking using `llama-3.2-3b-preview`
- `summarizeResults()` - Result summarization using `llama-3.3-70b-versatile`
- `generateAnswer()` - Q&A with citations
- `testConnection()` - API health check

**Usage:**
```javascript
import { rerankDocuments, summarizeResults, generateAnswer } from '../groq/groqClient.js';

// Rerank documents based on query relevance
const reranked = await rerankDocuments("query", documents, topK=10);

// Summarize search results
const summary = await summarizeResults("query", documents);

// Generate answer from context
const answer = await generateAnswer("question", contextDocuments);
```

### Query Preprocessor (`src/utils/query-preprocessing/queryPreprocessor.js`)

Complete query transformation pipeline:
- Normalization (lowercase, trim, special character removal)
- Abbreviation expansion (healthcare domain)
- Synonym expansion (multiple query variations)
- Test case ID preservation

**Usage:**
```javascript
import { preprocessQuery, analyzeQuery } from '../query-preprocessing/queryPreprocessor.js';

// Full preprocessing
const result = preprocessQuery("user OP login issue with OTP");
// Returns: {
//   original: "user OP login issue with OTP",
//   normalized: "user outpatient login issue with one time password",
//   abbreviationExpanded: "user outpatient login issue with one time password",
//   synonymExpanded: ["user outpatient login issue...", "customer inpatient access...", ...],
//   metadata: {...}
// }

// Analyze without transforming
const analysis = analyzeQuery("user OP login");
// Returns: { hasAbbreviations: true, hasSynonyms: true, ... }
```

## Feature Highlights

### 1. Multi-Provider Embeddings
- Easily switch embedding providers in `.env`
- Automatic retry with exponential backoff
- Cost tracking for batches

### 2. Hybrid Search
- Combines BM25 (lexical) and Vector (semantic) search
- Optional LLM reranking for precision
- Configurable metadata filtering

### 3. Healthcare Domain Support
- Pre-configured abbreviations (UHID, MRN, OTP, BP, HR, etc.)
- Healthcare-specific synonyms (patient, doctor, appointment, etc.)
- Domain-aware preprocessing

### 4. Quality Assurance
- Job tracking for long-running operations
- Graceful error handling with fallbacks
- Comprehensive logging

## Performance Considerations

- **Vector Search**: ~200ms per query (MongoDB Atlas vector search)
- **Reranking**: +500ms-2s depending on document count and model
- **Embeddings**: 100-500ms per batch depending on provider
- **Summarization**: 1-5s depending on document count

## Troubleshooting

### Connection Issues
```
Error: Failed to connect to MongoDB
Solution: Check MONGODB_URI, DB_NAME, COLLECTION_NAME in .env
```

### Embedding Generation Fails
```
Error: MISTRAL_API_KEY is required
Solution: Set MISTRAL_API_KEY (or other provider key) in .env
```

### Empty Results from Search
```
No documents returned
Solution: Ensure collection has documents with embedding vectors created
```

### Reranking Not Working
```
Error: GROQ_API_KEY is required
Solution: Set GROQ_API_KEY in .env
```

## Next Steps

1. **Create embeddings** for your test cases using the batch API
2. **Test full search workflow** with preprocessing, hybrid search, and reranking
3. **Integrate into UI** for end-user search experience
4. **Monitor performance** and optimize based on metrics
5. **Customize domain** abbreviations and synonyms for your use case

## Additional Resources

- [Mistral AI Documentation](https://docs.mistral.ai/)
- [Groq API Reference](https://console.groq.com/docs/api-reference)
- [MongoDB Atlas Vector Search](https://www.mongodb.com/docs/atlas/atlas-vector-search/)
- [OpenAI Embeddings](https://platform.openai.com/docs/guides/embeddings)
- [Cohere API](https://docs.cohere.com/docs/embeddings)

## Support

For issues or questions about the RAG integration:
1. Check the documentation files in `src/utils/`
2. Review error logs and stack traces
3. Test individual components in isolation
4. Verify environment configuration

import * as mistral from './mistralEmbedding.js';
import * as openai from './openaiEmbedding.js';
import * as cohere from './cohereEmbedding.js';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Generic wrapper to pick a provider and model for embeddings.
 * model and provider parameters override env vars when provided.
 */
export async function generateEmbedding(text, model = undefined, provider = undefined) {
  const chosenProvider = provider || process.env.EMBEDDING_PROVIDER || process.env.INGEST_EMBEDDING_PROVIDER || 'mistral';
  const chosenModel = model || process.env.INGEST_EMBEDDING_MODEL || process.env.EMBEDDING_MODEL || undefined;

  if (chosenProvider.toLowerCase() === 'openai') {
    return openai.generateEmbedding(text, chosenModel || 'text-embedding-3-small');
  }

  if (chosenProvider.toLowerCase() === 'cohere') {
    return cohere.generateEmbedding(text, chosenModel || 'embed-english-light-v2.0');
  }

  // default to mistral
  return mistral.generateEmbedding(text, 0);
}

export async function generateBatchEmbeddings(texts, model = undefined, provider = undefined) {
  const chosenProvider = provider || process.env.EMBEDDING_PROVIDER || process.env.INGEST_EMBEDDING_PROVIDER || 'mistral';
  const chosenModel = model || process.env.INGEST_EMBEDDING_MODEL || process.env.EMBEDDING_MODEL || undefined;

  if (chosenProvider.toLowerCase() === 'openai') {
    return openai.generateBatchEmbeddings(texts, chosenModel || 'text-embedding-3-small');
  }

  if (chosenProvider.toLowerCase() === 'cohere') {
    return cohere.generateBatchEmbeddings(texts, chosenModel || 'embed-english-light-v2.0');
  }

  // default to mistral
  return mistral.generateBatchEmbeddings(texts);
}

export default { generateEmbedding, generateBatchEmbeddings };

import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const COHERE_API_KEY = process.env.COHERE_API_KEY;
const COHERE_API_BASE = process.env.COHERE_API_BASE || 'https://api.cohere.com/v1';

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 1000;

function validateConfig() {
  if (!COHERE_API_KEY) {
    throw new Error('COHERE_API_KEY is required. Please set it in your .env file');
  }
}

/**
 * Generate embedding for a single text using Cohere
 * @param {string} text
 * @param {string} model
 */
export async function generateEmbedding(text, model = 'embed-english-light-v2.0', retryCount = 0) {
  validateConfig();

  try {
    const body = {
      model,
      texts: [text],
      input_type: 'classification',
      truncate: 'NONE'
    };

    const resp = await axios.post(
      `${COHERE_API_BASE}/embed`,
      body,
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `BEARER ${COHERE_API_KEY}`
        },
        timeout: 30000
      }
    );

    if (!resp.data || !resp.data.embeddings || !Array.isArray(resp.data.embeddings) || resp.data.embeddings.length === 0) {
      throw new Error('Invalid response from Cohere embed API');
    }

    return {
      embedding: resp.data.embeddings[0],
      model: model,
      usage: resp.data.usage
    };

  } catch (error) {
    if (retryCount < MAX_RETRIES) {
      const wait = RETRY_DELAY_MS * Math.pow(2, retryCount);
      await new Promise(r => setTimeout(r, wait));
      return generateEmbedding(text, model, retryCount + 1);
    }

    if (error.response) {
      throw new Error(`Cohere API error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
    }
    throw new Error(`Failed to generate Cohere embedding: ${error.message}`);
  }
}

export async function generateBatchEmbeddings(texts, model = 'embed-english-light-v2.0', retryCount = 0) {
  validateConfig();

  if (!Array.isArray(texts) || texts.length === 0) {
    throw new Error('texts must be a non-empty array');
  }

  try {
    const body = {
      model,
      texts,
      input_type: 'classification',
      truncate: 'NONE'
    };

    const resp = await axios.post(
      `${COHERE_API_BASE}/embed`,
      body,
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `BEARER ${COHERE_API_KEY}`
        },
        timeout: 60000
      }
    );

    if (!resp.data || !resp.data.embeddings || !Array.isArray(resp.data.embeddings)) {
      throw new Error('Invalid response from Cohere embed API');
    }

    return {
      embeddings: resp.data.embeddings,
      model: model,
      usage: resp.data.usage
    };

  } catch (error) {
    if (retryCount < MAX_RETRIES) {
      const wait = RETRY_DELAY_MS * Math.pow(2, retryCount);
      await new Promise(r => setTimeout(r, wait));
      return generateBatchEmbeddings(texts, model, retryCount + 1);
    }

    if (error.response) {
      throw new Error(`Cohere API error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
    }
    throw new Error(`Failed to generate Cohere batch embeddings: ${error.message}`);
  }
}

export default { generateEmbedding, generateBatchEmbeddings };

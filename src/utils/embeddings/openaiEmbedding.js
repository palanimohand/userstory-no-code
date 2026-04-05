import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_API_BASE = process.env.OPENAI_API_BASE || 'https://api.openai.com/v1';

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 1000;

function validateConfig() {
  if (!OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is required. Set it in your .env file');
  }
}

export async function generateEmbedding(text, model = 'text-embedding-3-small', retryCount = 0) {
  validateConfig();

  try {
    const resp = await axios.post(
      `${OPENAI_API_BASE}/embeddings`,
      { model, input: text },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${OPENAI_API_KEY}`
        },
        timeout: 30000
      }
    );

    if (!resp.data || !resp.data.data || !resp.data.data[0]) {
      throw new Error('Invalid response from OpenAI Embeddings API');
    }

    return {
      embedding: resp.data.data[0].embedding,
      model: resp.data.model || model,
      usage: resp.data.usage
    };

  } catch (error) {
    if (retryCount < MAX_RETRIES) {
      const wait = RETRY_DELAY_MS * Math.pow(2, retryCount);
      await new Promise(r => setTimeout(r, wait));
      return generateEmbedding(text, model, retryCount + 1);
    }

    if (error.response) {
      throw new Error(`OpenAI API error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
    }
    throw new Error(`Failed to generate embedding: ${error.message}`);
  }
}

export async function generateBatchEmbeddings(texts, model = 'text-embedding-3-small', retryCount = 0) {
  validateConfig();

  if (!Array.isArray(texts) || texts.length === 0) {
    throw new Error('texts must be a non-empty array');
  }

  try {
    const resp = await axios.post(
      `${OPENAI_API_BASE}/embeddings`,
      { model, input: texts },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${OPENAI_API_KEY}`
        },
        timeout: 60000
      }
    );

    if (!resp.data || !resp.data.data) {
      throw new Error('Invalid response from OpenAI Embeddings API');
    }

    const embeddings = resp.data.data.map(d => d.embedding);
    return {
      embeddings,
      model: resp.data.model || model,
      usage: resp.data.usage
    };

  } catch (error) {
    if (retryCount < MAX_RETRIES) {
      const wait = RETRY_DELAY_MS * Math.pow(2, retryCount);
      await new Promise(r => setTimeout(r, wait));
      return generateBatchEmbeddings(texts, model, retryCount + 1);
    }

    if (error.response) {
      throw new Error(`OpenAI API error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
    }
    throw new Error(`Failed to generate batch embeddings: ${error.message}`);
  }
}

export default { generateEmbedding, generateBatchEmbeddings };

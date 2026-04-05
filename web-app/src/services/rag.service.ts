/**
 * RAG Service
 * API methods for the Retrieval-Augmented Generation pipeline
 */

import apiClient from './api.client';
import { endpoints } from '@/config';
import type {
  PreprocessingResult,
  SearchResult,
  SummaryResult,
  GenerationResult,
  ValidationResult,
  TestCase,
} from '@/types';

const API_BASE = '/api/rag';

// ============================================================================
// Request/Response Types
// ============================================================================

interface PreprocessQueryOptions {
  enableAbbreviations?: boolean;
  enableSynonyms?: boolean;
  maxSynonymVariations?: number;
  smartExpansion?: boolean;
  preserveTestCaseIds?: boolean;
}

interface HybridSearchOptions {
  limit?: number;
  bm25Weight?: number;
  vectorWeight?: number;
  filters?: Record<string, any>;
}

interface RerankOptions {
  limit?: number;
  fusionMethod?: 'rrf' | 'linear' | 'weighted';
  rerankTopK?: number;
  bm25Weight?: number;
  vectorWeight?: number;
}

interface DeduplicationOptions {
  threshold?: number;
}

interface SummarizationOptions {
  summaryType?: 'concise' | 'detailed' | 'bullet-points';
}

interface GenerationOptions {
  temperature?: number;
  maxTokens?: number;
}

interface NextIdResponse {
  latestId: string;
  nextTestCaseId: string;
}

// ============================================================================
// RAG Pipeline Service Methods
// ============================================================================

export const ragService = {
  /**
   * Health check - Verify RAG service is running
   */
  async healthCheck(): Promise<{ status: string }> {
    return apiClient.get(`${API_BASE}/health`);
  },

  /**
   * STEP 1: Query Preprocessing
   * Normalize, expand abbreviations, and generate synonyms
   */
  async preprocessQuery(
    query: string,
    options: PreprocessQueryOptions = {}
  ): Promise<PreprocessingResult> {
    return apiClient.post(`${API_BASE}/search/preprocess`, {
      query,
      options: {
        enableAbbreviations: true,
        enableSynonyms: true,
        maxSynonymVariations: 5,
        ...options,
      },
    });
  },

  /**
   * STEP 2: Hybrid Search
   * BM25 (lexical) + Vector (semantic) search with weighted fusion
   */
  async hybridSearch(
    query: string,
    options: HybridSearchOptions = {}
  ): Promise<SearchResult> {
    return apiClient.post(`${API_BASE}/search/hybrid`, {
      query,
      limit: 50,
      bm25Weight: 0.4,
      vectorWeight: 0.6,
      ...options,
    });
  },

  /**
   * STEP 3: RRF Re-Ranking
   * Reciprocal Rank Fusion with cross-encoder scoring
   */
  async rerankResults(
    params: {
      query: string;
      results: TestCase[];
      limit?: number;
      fusionMethod?: string;
    }
  ): Promise<{ results: TestCase[]; executionTime?: number; stats?: any }> {
    return apiClient.post(`${API_BASE}/search/rerank`, {
      query: params.query,
      limit: 10,
      fusionMethod: 'rrf',
      bm25Weight: 0.4,
      vectorWeight: 0.6,
      ...params,
    });
  },

  /**
   * STEP 4: Deduplication
   * Remove similar results based on cosine similarity threshold
   */
  async deduplicateResults(
    results: TestCase[],
    options: DeduplicationOptions = {}
  ): Promise<{ deduplicated: TestCase[]; stats: { duplicatesRemoved: number } }> {
    // Strip embeddings to reduce payload
    const resultsWithoutEmbeddings = results.map(({ embedding, ...rest }: any) => rest);

    return apiClient.post(`${API_BASE}/search/deduplicate`, {
      results: resultsWithoutEmbeddings,
      threshold: 0.95,
      ...options,
    });
  },

  /**
   * STEP 5: Summarization
   * Generate RAG summary from retrieved documents
   */
  async summarizeResults(
    results: TestCase[],
    options: SummarizationOptions = {}
  ): Promise<SummaryResult> {
    // Strip embeddings to reduce payload
    const resultsWithoutEmbeddings = results.map(({ embedding, ...rest }: any) => rest);

    return apiClient.post(`${API_BASE}/summarize`, {
      results: resultsWithoutEmbeddings,
      summaryType: 'detailed',
      ...options,
    });
  },

  /**
   * Get next test case ID
   * Fetch the next sequential test case ID from the database
   */
  async getNextTestCaseId(): Promise<NextIdResponse> {
    return apiClient.get(`${endpoints.BASE_API}/testcases/latest-id`);
  },

  /**
   * STEP 6-7: Generate Test Cases
   * Build prompt and generate test cases using LLM
   */
  async generateTestCases(params: {
    query: string;
    context: {
      preprocessingData?: any;
      searchResults?: TestCase[];
      summary?: string;
      nextTestCaseId?: string;
    };
    options?: GenerationOptions;
  }): Promise<GenerationResult> {
    return apiClient.post(`${endpoints.BASE_API}/test-prompt`, {
      prompt: this._buildPrompt(params),
      temperature: 0.5,
      maxTokens: 10000,
      ...params.options,
    });
  },

  /**
   * STEP 8: JSON Validation
   * Validate and parse LLM response
   */
  async validateResponse(response: any): Promise<ValidationResult> {
    let rawResponse = response;

    // Handle different response formats
    if (response?.raw) {
      rawResponse = response.raw;
    } else if (typeof response === 'string') {
      rawResponse = response;
    }

    try {
      let jsonText = rawResponse;

      // Extract from markdown code block
      let match = jsonText.match(/```json\s*([\s\S]*?)\s*```/);
      if (match) {
        jsonText = match[1].trim();
      } else {
        // Extract JSON object
        match = jsonText.match(/\{[\s\S]*\}/);
        if (match) {
          jsonText = match[0];
        }
      }

      // Fix truncated JSON
      if (!jsonText.endsWith('}') && !jsonText.endsWith(']')) {
        const openBraces = (jsonText.match(/\{/g) || []).length;
        const closeBraces = (jsonText.match(/\}/g) || []).length;
        const openBrackets = (jsonText.match(/\[/g) || []).length;
        const closeBrackets = (jsonText.match(/\]/g) || []).length;

        if (openBraces > closeBraces) {
          jsonText += '}'.repeat(openBraces - closeBraces);
        }
        if (openBrackets > closeBrackets) {
          jsonText += ']'.repeat(openBrackets - closeBrackets);
        }
      }

      // Clean up escape sequences
      jsonText = jsonText
        .replace(/\\"/g, '"')
        .replace(/\\n/g, '\\n')
        .replace(/[\r\n]+/g, ' ');

      const parsedResponse = JSON.parse(jsonText);

      // Validate structure
      const errors: string[] = [];

      if (!parsedResponse.analysis) {
        errors.push('Missing "analysis" object');
      }
      if (!Array.isArray(parsedResponse.newTestCases)) {
        errors.push('Missing or invalid "newTestCases" array');
      }

      return {
        isValid: errors.length === 0,
        errors: errors.length > 0 ? errors : undefined,
        parsedResponse,
        testCasesCount: parsedResponse.newTestCases?.length || 0,
      };
    } catch (error) {
      return {
        isValid: false,
        errors: [error instanceof Error ? error.message : 'JSON parsing failed'],
        parsedResponse: null,
      };
    }
  },

  /**
   * Generate search results
   * Wrapper for multiple search endpoints
   */
  async vectorSearch(query: string, options: any = {}): Promise<SearchResult> {
    return apiClient.post(`${API_BASE}/search/vector`, {
      query,
      topK: 10,
      ...options,
    });
  },

  /**
   * List available files
   * Get metadata for uploaded/imported files
   */
  async listFiles(): Promise<{ files: any[] }> {
    return apiClient.get(`${API_BASE}/files`);
  },

  /**
   * Get distinct metadata values
   * For filtering search results
   */
  async getDistinctMetadata(field: string): Promise<{ values: string[] }> {
    return apiClient.get(`${API_BASE}/metadata/distinct`, {
      params: { field },
    });
  },

  /**
   * Internal: Build prompt for test case generation
   */
  _buildPrompt(params: {
    query: string;
    context: {
      preprocessingData?: any;
      searchResults?: TestCase[];
      summary?: string;
      nextTestCaseId?: string;
    };
  }): string {
    const { query, context } = params;
    const {
      preprocessingData,
      searchResults = [],
      summary = '',
      nextTestCaseId = 'TC_NEW_001',
    } = context;

    // Reference test cases (top 5 most relevant)
    const topRelevant = searchResults.slice(0, 5);
    const essentialTestCases = topRelevant.map((tc: any) => ({
      id: tc.id,
      module: tc.module,
      title: tc.title || tc.testCaseTitle,
      steps: tc.steps || tc.testSteps,
      priority: tc.priority,
    }));

    return `# Test Case Generation Prompt

## Instructions
You are an expert QA engineer. Generate comprehensive test cases for the following user story.

## User Story
${query}

## Related Test Cases (Reference)
${JSON.stringify(essentialTestCases, null, 2)}

## RAG Summary
${summary}

## Requirements
1. Start IDs from ${nextTestCaseId}, continue sequentially
2. Format testSteps with \\r\\n: "1.Step\\r\\n2.Step\\r\\n..."
3. Include 5-8 steps per test case
4. Generate 6 test cases covering various scenarios
5. Add linkedUserStories and sourceCitations arrays

## Output Format
Return a JSON object with:
- analysis: { userStoryTitle, userStoryModule, existingCoverageCount, gapsIdentified }
- newTestCases: Array of test case objects
- rationale: Array of { testCaseId, reason }
- recommendations: String with recommendations`;
  },
};

export default ragService;

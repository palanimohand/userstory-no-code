/**
 * RAG Pipeline Types
 * Type definitions for the RAG (Retrieval-Augmented Generation) pipeline
 */

/**
 * Workflow step status
 */
export type WorkflowStepStatus = 'pending' | 'running' | 'completed' | 'failed' | 'warning';

/**
 * Workflow step definition
 */
export interface WorkflowStep {
  id: number;
  name: string;
  description: string;
  status: WorkflowStepStatus;
  icon: string;
  progress?: number;
  metadata?: Record<string, string | number>;
}

/**
 * Test case from search results
 */
export interface TestCase {
  id?: string;
  testCaseId: string;
  title?: string;
  testCaseTitle: string;
  module: string;
  testCaseDescription?: string;
  preconditions?: string;
  testSteps: string | string[];
  expectedResults?: string;
  priority: string;
  testType?: string;
  score?: number;
  linkedUserStories?: string[];
  sourceCitations?: string[];
  estimatedExecutionTime?: string;
  [key: string]: any;
}

/**
 * Preprocessing result
 */
export interface PreprocessingResult {
  originalQuery: string;
  processedQuery: string;
  normalized: string;
  transformations?: string[];
  metadata?: Record<string, any>;
}

/**
 * Search result
 */
export interface SearchResult {
  results: TestCase[];
  executionTime?: number;
  count?: number;
}

/**
 * Summary result
 */
export interface SummaryResult {
  summary: string;
  tokens?: {
    input: number;
    output: number;
    total: number;
  };
  cost?: {
    input: number;
    output: number;
    total: number;
  };
}

/**
 * Generation result
 */
export interface GenerationResult {
  response: any;
  tokens?: {
    input: number;
    output: number;
    total: number;
  };
  cost?: {
    input: number;
    output: number;
    total: number;
  };
  model?: string;
}

/**
 * Validation result
 */
export interface ValidationResult {
  isValid: boolean;
  errors?: string[];
  parsedResponse?: any;
  testCasesCount?: number;
}

/**
 * Complete RAG pipeline result
 */
export interface RagPipelineResult {
  status: 'success' | 'failed';
  originalQuery: string;
  processedQuery: string;
  referenceTestCases: TestCase[];
  generatedResponse: any;
  newTestCases: TestCase[];
  summary: string;
  stats: {
    totalSearchResults: number;
    relevantResults: number;
    duplicatesRemoved: number;
    averageSimilarity: number;
    generatedTestCases: number;
  };
  timing: {
    startTime: number;
    endTime: number;
    searchTime?: number;
    rerankTime?: number;
  };
  costs: {
    preprocessing: number;
    generation: number;
    total: number;
  };
}

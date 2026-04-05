/**
 * RAG Pipeline Page
 * Complete Retrieval-Augmented Generation workflow for test case generation
 * 
 * Workflow Steps:
 * 1. User Input (query/user story)
 * 2. Query Preprocessing (normalize, abbreviations, synonyms)
 * 3. Hybrid Search (BM25 + Vector)
 * 4. RRF Re-Ranking
 * 5. Deduplication
 * 6. Summarization
 * 7. Prompt Building
 * 8. LLM Generation
 * 9. JSON Validation
 * 10. Result Display
 */

import { useState, useCallback } from 'react';
import {
  AlertCircle,
  Zap,
  Clock,
  CheckCircle2,
  FileText,
  Lightbulb,
} from 'lucide-react';
import { PageContainer } from '@/components/layout';
import { useToast } from '@/components/common';
import {
  QueryInput,
  WorkflowSteps,
  ResultsDisplay,
  MetricsPanel,
} from './components';
import { ragService } from '@/services';
import type { RagPipelineResult, WorkflowStep } from '@/types';

interface RagState {
  query: string;
  isProcessing: boolean;
  progress: number;
  steps: WorkflowStep[];
  result: RagPipelineResult | null;
  error: string | null;
  startTime: number | null;
  endTime: number | null;
}

const INITIAL_STEPS: WorkflowStep[] = [
  {
    id: 1,
    name: 'User Input Validation',
    description: 'Validate user story input',
    status: 'pending',
    icon: 'input',
  },
  {
    id: 2,
    name: 'Query Preprocessing',
    description: 'Normalize, expand abbreviations and synonyms',
    status: 'pending',
    icon: 'settings',
  },
  {
    id: 3,
    name: 'Hybrid Search',
    description: 'BM25 + Vector similarity search',
    status: 'pending',
    icon: 'search',
  },
  {
    id: 4,
    name: 'RRF Re-Ranking',
    description: 'Cross-encoder scoring and fusion',
    status: 'pending',
    icon: 'target',
  },
  {
    id: 5,
    name: 'Deduplication',
    description: 'Remove similar results (cosine > 0.95)',
    status: 'pending',
    icon: 'filter',
  },
  {
    id: 6,
    name: 'Summarization',
    description: 'RAG summary generation',
    status: 'pending',
    icon: 'document',
  },
  {
    id: 7,
    name: 'Prompt Building',
    description: 'ICEPOT template with context',
    status: 'pending',
    icon: 'template',
  },
  {
    id: 8,
    name: 'LLM Generation',
    description: 'Test case generation via LLM',
    status: 'pending',
    icon: 'brain',
  },
  {
    id: 9,
    name: 'JSON Validation',
    description: 'Validate and parse response',
    status: 'pending',
    icon: 'check',
  },
  {
    id: 10,
    name: 'Result Preparation',
    description: 'Format and display results',
    status: 'pending',
    icon: 'success',
  },
];

export function RagPipeline() {
  const toast = useToast();
  const [state, setState] = useState<RagState>({
    query: '',
    isProcessing: false,
    progress: 0,
    steps: INITIAL_STEPS,
    result: null,
    error: null,
    startTime: null,
    endTime: null,
  });

  /**
   * Update a specific workflow step
   */
  const updateStep = useCallback((stepId: number, updates: Partial<WorkflowStep>) => {
    setState((prev) => ({
      ...prev,
      steps: prev.steps.map((step) =>
        step.id === stepId ? { ...step, ...updates } : step
      ),
    }));
  }, []);

  /**
   * Execute complete RAG pipeline
   */
  const executeRagPipeline = useCallback(async () => {
    // Validate input
    if (!state.query.trim()) {
      toast.error('Please enter a user story');
      return;
    }

    setState((prev) => ({
      ...prev,
      isProcessing: true,
      error: null,
      result: null,
      startTime: Date.now(),
      endTime: null,
      progress: 0,
    }));

    try {
      // STEP 1: User Input Validation
      updateStep(1, { status: 'running', progress: 0 });
      setState((prev) => ({ ...prev, progress: 5 }));

      await new Promise((resolve) => setTimeout(resolve, 200));
      updateStep(1, { status: 'completed' });

      // STEP 2: Query Preprocessing
      updateStep(2, { status: 'running', progress: 0 });
      setState((prev) => ({ ...prev, progress: 10 }));

      const preprocessResult = await ragService.preprocessQuery(state.query, {
        enableAbbreviations: true,
        enableSynonyms: true,
        maxSynonymVariations: 5,
      });

      updateStep(2, {
        status: 'completed',
        metadata: {
          originalQuery: state.query,
          processedQuery: preprocessResult.processedQuery,
          transformations: preprocessResult.transformations?.length || 0,
        },
      });

      setState((prev) => ({ ...prev, progress: 20 }));

      // STEP 3: Hybrid Search
      updateStep(3, { status: 'running', progress: 0 });

      const searchResult = await ragService.hybridSearch(
        preprocessResult.processedQuery,
        {
          limit: 50,
          bm25Weight: 0.4,
          vectorWeight: 0.6,
        }
      );

      updateStep(3, {
        status: 'completed',
        metadata: {
          resultsCount: searchResult.results?.length || 0,
          executionTime: searchResult.executionTime,
        },
      });

      setState((prev) => ({ ...prev, progress: 35 }));

      // STEP 4: RRF Re-Ranking
      updateStep(4, { status: 'running', progress: 0 });

      const rerankResult = await ragService.rerankResults({
        query: preprocessResult.processedQuery,
        results: searchResult.results || [],
        limit: 10,
        fusionMethod: 'rrf',
      });

      const rerankedResults = rerankResult.results || searchResult.results || [];

      updateStep(4, {
        status: 'completed',
        metadata: {
          topResults: rerankedResults.length,
          executionTime: rerankResult.executionTime,
        },
      });

      setState((prev) => ({ ...prev, progress: 45 }));

      // STEP 5: Deduplication
      updateStep(5, { status: 'running', progress: 0 });

      let finalResults = rerankedResults;
      let dedupStats = { duplicatesRemoved: 0 };

      if (finalResults.length > 5) {
        const dedupResult = await ragService.deduplicateResults(finalResults, {
          threshold: 0.95,
        });

        finalResults = dedupResult.deduplicated || finalResults;
        dedupStats = dedupResult.stats || dedupStats;
      }

      updateStep(5, {
        status: 'completed',
        metadata: {
          uniqueResults: finalResults.length,
          duplicatesRemoved: dedupStats.duplicatesRemoved,
        },
      });

      setState((prev) => ({ ...prev, progress: 55 }));

      // STEP 6: Summarization
      updateStep(6, { status: 'running', progress: 0 });

      const summaryResult = await ragService.summarizeResults(
        finalResults.slice(0, 5),
        {
          summaryType: 'detailed',
        }
      );

      updateStep(6, {
        status: 'completed',
        metadata: {
          tokensUsed: summaryResult.tokens?.total || 0,
          cost: summaryResult.cost?.total || 0,
        },
      });

      setState((prev) => ({ ...prev, progress: 65 }));

      // STEP 7: Prompt Building
      updateStep(7, { status: 'running', progress: 0 });

      // Get next test case ID
      const nextIdResult = await ragService.getNextTestCaseId();
      const nextTestCaseId = nextIdResult.nextTestCaseId || 'TC_NEW_001';

      updateStep(7, {
        status: 'completed',
        metadata: {
          nextId: nextTestCaseId,
          contextSize: finalResults.length,
        },
      });

      await new Promise((resolve) => setTimeout(resolve, 200));

      setState((prev) => ({ ...prev, progress: 75 }));

      // STEP 8: LLM Generation
      updateStep(8, { status: 'running', progress: 0 });

      const generationResult = await ragService.generateTestCases({
        query: state.query,
        context: {
          preprocessingData: preprocessResult,
          searchResults: finalResults,
          summary: summaryResult.summary,
          nextTestCaseId: nextTestCaseId,
        },
        options: {
          temperature: 0.5,
          maxTokens: 10000,
        },
      });

      updateStep(8, {
        status: 'completed',
        metadata: {
          tokensUsed: generationResult.tokens?.total || 0,
          cost: generationResult.cost?.total || 0,
          model: generationResult.model,
        },
      });

      setState((prev) => ({ ...prev, progress: 85 }));

      // STEP 9: JSON Validation
      updateStep(9, { status: 'running', progress: 0 });

      const validationResult = await ragService.validateResponse(
        generationResult.response
      );

      updateStep(9, {
        status: validationResult.isValid ? 'completed' : 'warning',
        metadata: {
          errorsFound: validationResult.errors?.length || 0,
          testCasesGenerated: validationResult.testCasesCount || 0,
        },
      });

      setState((prev) => ({ ...prev, progress: 95 }));

      // STEP 10: Result Preparation
      updateStep(10, { status: 'running', progress: 0 });

      const finalResult: RagPipelineResult = {
        status: 'success',
        originalQuery: state.query,
        processedQuery: preprocessResult.processedQuery,
        referenceTestCases: finalResults,
        generatedResponse: validationResult.parsedResponse || generationResult.response,
        newTestCases: validationResult.parsedResponse?.newTestCases || [],
        summary: summaryResult.summary,
        stats: {
          totalSearchResults: searchResult.results?.length || 0,
          relevantResults: finalResults.length,
          duplicatesRemoved: dedupStats.duplicatesRemoved,
          averageSimilarity:
            finalResults.reduce((sum, tc) => sum + (tc.score || 0), 0) /
            (finalResults.length || 1),
          generatedTestCases: validationResult.parsedResponse?.newTestCases?.length || 0,
        },
        timing: {
          startTime: state.startTime || 0,
          endTime: Date.now(),
          searchTime: searchResult.executionTime || 0,
          rerankTime: rerankResult.executionTime || 0,
        },
        costs: {
          preprocessing: summaryResult.cost?.total || 0,
          generation: generationResult.cost?.total || 0,
          total: (summaryResult.cost?.total || 0) + (generationResult.cost?.total || 0),
        },
      };

      updateStep(10, { status: 'completed' });
      setState((prev) => ({
        ...prev,
        progress: 100,
        result: finalResult,
        endTime: Date.now(),
      }));

      toast.success('RAG pipeline completed successfully!');
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Pipeline execution failed';

      setState((prev) => ({
        ...prev,
        error: errorMessage,
        progress: 0,
      }));

      // Mark current step as failed
      const runningStep = state.steps.find((s) => s.status === 'running');
      if (runningStep) {
        updateStep(runningStep.id, { status: 'failed' });
      }

      toast.error(`Error: ${errorMessage}`);
    } finally {
      setState((prev) => ({
        ...prev,
        isProcessing: false,
      }));
    }
  }, [state.query, state.startTime, updateStep, toast]);

  /**
   * Reset pipeline for new query
   */
  const resetPipeline = useCallback(() => {
    setState({
      query: '',
      isProcessing: false,
      progress: 0,
      steps: INITIAL_STEPS,
      result: null,
      error: null,
      startTime: null,
      endTime: null,
    });
  }, []);

  return (
    <PageContainer title="RAG Pipeline" description="Complete test case generation workflow">
      <div className="space-y-8">
        {/* Header Section */}
        <div className="rounded-lg border bg-card p-6">
          <div className="mb-4 flex items-center gap-3">
            <Zap className="h-6 w-6 text-yellow-500" />
            <div>
              <h2 className="text-xl font-bold">Retrieval-Augmented Generation</h2>
              <p className="text-sm text-muted-foreground">
                Multi-step intelligent test case generation with semantic search and LLM
              </p>
            </div>
          </div>

          {/* Key Benefits */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <span>Intelligent Search</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Lightbulb className="h-4 w-4 text-blue-500" />
              <span>Context-Aware Generation</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-purple-500" />
              <span>Real-Time Progress</span>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {state.error && (
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
            <div className="flex gap-3">
              <AlertCircle className="h-5 w-5 flex-shrink-0 text-destructive" />
              <div>
                <h3 className="font-semibold text-destructive">Error</h3>
                <p className="text-sm text-destructive/80">{state.error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column: Query Input & Workflow */}
          <div className="space-y-6 lg:col-span-2">
            {/* Query Input */}
            <QueryInput
              query={state.query}
              onQueryChange={(query) => setState((prev) => ({ ...prev, query }))}
              onExecute={executeRagPipeline}
              onReset={resetPipeline}
              isLoading={state.isProcessing}
              progress={state.progress}
            />

            {/* Workflow Steps */}
            <WorkflowSteps
              steps={state.steps}
              progress={state.progress}
              isProcessing={state.isProcessing}
            />
          </div>

          {/* Right Column: Metrics Panel */}
          <div>
            <MetricsPanel
              result={state.result}
              isProcessing={state.isProcessing}
              progress={state.progress}
            />
          </div>
        </div>

        {/* Results Display */}
        {state.result && (
          <ResultsDisplay
            result={state.result}
            onExport={() => {
              toast.success('Export functionality coming soon!');
            }}
          />
        )}
      </div>
    </PageContainer>
  );
}

export default RagPipeline;

/**
 * Results Display Component
 * Shows reference and generated test cases with detailed information
 */

import { useState } from 'react';
import {
  BookOpen,
  Sparkles,
  FileDown,
  Copy,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { RagPipelineResult } from '@/types';

interface ResultsDisplayProps {
  result: RagPipelineResult;
  onExport?: () => void;
}

function TestCaseRow({
  testCase,
  isReference = false,
}: {
  testCase: any;
  isReference?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="border-b last:border-b-0">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 text-left hover:bg-muted/50 transition-colors flex items-center justify-between"
      >
        <div className="flex-1 min-w-0">
          <div className="font-mono text-xs font-semibold text-primary mb-1">
            {testCase.testCaseId || testCase.id}
          </div>
          <div className="font-medium text-sm truncate">
            {testCase.testCaseTitle || testCase.title}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            {testCase.module}{isReference && testCase.score && ` • Score: ${testCase.score.toFixed(3)}`}
          </div>
        </div>
        <div className="ml-4 flex items-center gap-2 flex-shrink-0">
          <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200">
            {testCase.priority}
          </span>
          {expanded ? (
            <ChevronUp className="h-5 w-5 text-muted-foreground" />
          ) : (
            <ChevronDown className="h-5 w-5 text-muted-foreground" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="border-t bg-muted/30 p-4 space-y-3 text-sm">
          {testCase.testCaseDescription && (
            <div>
              <h4 className="font-semibold mb-1">Description</h4>
              <p className="text-muted-foreground">{testCase.testCaseDescription}</p>
            </div>
          )}

          {testCase.preconditions && (
            <div>
              <h4 className="font-semibold mb-1">Preconditions</h4>
              <p className="text-muted-foreground whitespace-pre-wrap">{testCase.preconditions}</p>
            </div>
          )}

          {testCase.testSteps && (
            <div>
              <h4 className="font-semibold mb-1">Test Steps</h4>
              <div className="bg-background/50 rounded p-2 text-xs font-mono whitespace-pre-wrap max-h-48 overflow-y-auto">
                {typeof testCase.testSteps === 'string'
                  ? testCase.testSteps
                  : Array.isArray(testCase.testSteps)
                    ? testCase.testSteps.join('\n')
                    : 'N/A'}
              </div>
            </div>
          )}

          {testCase.expectedResults && (
            <div>
              <h4 className="font-semibold mb-1">Expected Results</h4>
              <p className="text-muted-foreground whitespace-pre-wrap">{testCase.expectedResults}</p>
            </div>
          )}

          {testCase.linkedUserStories && (
            <div>
              <h4 className="font-semibold mb-1">Linked User Stories</h4>
              <div className="flex flex-wrap gap-1">
                {testCase.linkedUserStories.map((story: string, idx: number) => (
                  <span
                    key={idx}
                    className="inline-block px-2 py-1 rounded text-xs bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-200"
                  >
                    {story}
                  </span>
                ))}
              </div>
            </div>
          )}

          {testCase.estimatedExecutionTime && (
            <div>
              <h4 className="font-semibold mb-1">Estimated Execution Time</h4>
              <p className="text-muted-foreground">{testCase.estimatedExecutionTime}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function ResultsDisplay({ result, onExport }: ResultsDisplayProps) {
  const refTestCases = result.referenceTestCases || [];
  const genTestCases = result.newTestCases || [];

  return (
    <div className="space-y-6">
      {/* Summary Section */}
      <div className="rounded-lg border bg-card p-6">
        <h3 className="flex items-center gap-2 text-lg font-semibold mb-4">
          <Sparkles className="h-5 w-5 text-yellow-500" />
          Generation Summary
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          <div className="rounded-md border p-3">
            <div className="text-xs text-muted-foreground mb-1">Original Query</div>
            <div className="font-mono text-sm line-clamp-2">{result.originalQuery}</div>
          </div>

          <div className="rounded-md border p-3">
            <div className="text-xs text-muted-foreground mb-1">Processed Query</div>
            <div className="font-mono text-sm line-clamp-2">{result.processedQuery}</div>
          </div>

          <div className="rounded-md border p-3">
            <div className="text-xs text-muted-foreground mb-1">Reference Test Cases</div>
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {refTestCases.length}
            </div>
          </div>

          <div className="rounded-md border p-3">
            <div className="text-xs text-muted-foreground mb-1">Generated Test Cases</div>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {genTestCases.length}
            </div>
          </div>

          <div className="rounded-md border p-3">
            <div className="text-xs text-muted-foreground mb-1">Duplicates Removed</div>
            <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
              {result.stats.duplicatesRemoved}
            </div>
          </div>

          <div className="rounded-md border p-3">
            <div className="text-xs text-muted-foreground mb-1">Total Cost</div>
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              ${result.costs.total.toFixed(4)}
            </div>
          </div>
        </div>

        {/* RAG Summary */}
        <div className="mt-4 space-y-2">
          <h4 className="font-semibold text-sm">RAG Summary</h4>
          <div className="rounded-md bg-muted/50 p-3 text-sm">
            <p className="text-muted-foreground whitespace-pre-wrap">{result.summary}</p>
          </div>
        </div>
      </div>

      {/* Reference Test Cases */}
      <div className="rounded-lg border bg-card overflow-hidden">
        <div className="border-b bg-blue-50 px-6 py-4 flex items-center gap-2 dark:bg-blue-950">
          <BookOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          <h3 className="font-semibold">Reference Test Cases ({refTestCases.length})</h3>
        </div>

        {refTestCases.length === 0 ? (
          <div className="p-6 text-center text-muted-foreground">
            No reference test cases found
          </div>
        ) : (
          <div className="divide-y">
            {refTestCases.map((tc, idx) => (
              <TestCaseRow key={idx} testCase={tc} isReference={true} />
            ))}
          </div>
        )}
      </div>

      {/* Generated Test Cases */}
      <div className="rounded-lg border bg-card overflow-hidden">
        <div className="border-b bg-green-50 px-6 py-4 flex items-center gap-2 dark:bg-green-950">
          <Sparkles className="h-5 w-5 text-green-600 dark:text-green-400" />
          <h3 className="font-semibold">Generated Test Cases ({genTestCases.length})</h3>
        </div>

        {genTestCases.length === 0 ? (
          <div className="p-6 text-center text-muted-foreground">
            No test cases were generated
          </div>
        ) : (
          <div className="divide-y">
            {genTestCases.map((tc, idx) => (
              <TestCaseRow key={idx} testCase={tc} isReference={false} />
            ))}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 justify-end">
        <button
          onClick={() => {
            const content = JSON.stringify(result.generatedResponse, null, 2);
            navigator.clipboard.writeText(content);
            alert('Copied to clipboard!');
          }}
          className="flex items-center gap-2 rounded-md border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-muted transition-colors"
        >
          <Copy className="h-4 w-4" />
          Copy JSON
        </button>

        <button
          onClick={() => {
            const element = document.createElement('a');
            const file = new Blob([JSON.stringify(result.generatedResponse, null, 2)], {
              type: 'application/json',
            });
            element.href = URL.createObjectURL(file);
            element.download = `rag-result-${Date.now()}.json`;
            document.body.appendChild(element);
            element.click();
            document.body.removeChild(element);
          }}
          className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          <FileDown className="h-4 w-4" />
          Export JSON
        </button>
      </div>
    </div>
  );
}

export default ResultsDisplay;

/**
 * Query Input Component
 * Captures user story input for RAG pipeline
 */

import { FileText, Play, RotateCcw, AlertCircle } from 'lucide-react';

interface QueryInputProps {
  query: string;
  onQueryChange: (query: string) => void;
  onExecute: () => void;
  onReset: () => void;
  isLoading: boolean;
  progress: number;
}

export function QueryInput({
  query,
  onQueryChange,
  onExecute,
  onReset,
  isLoading,
  progress,
}: QueryInputProps) {
  return (
    <div className="space-y-4 rounded-lg border bg-card p-6">
      <div className="flex items-center gap-2">
        <FileText className="h-5 w-5 text-blue-500" />
        <h3 className="font-semibold">User Story Input</h3>
      </div>

      <p className="text-sm text-muted-foreground">
        Enter a user story or feature description. The RAG pipeline will search for related test
        cases and generate new ones based on the context.
      </p>

      <textarea
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        disabled={isLoading}
        placeholder="Example: As a user, I want to register a new account with email verification..."
        className="min-h-48 w-full resize-none rounded-md border bg-background px-3 py-2 text-sm placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
      />

      {/* Helpful Tips */}
      <div className="space-y-2 rounded-md bg-blue-50 p-3 dark:bg-blue-950">
        <div className="flex gap-2 text-sm text-blue-700 dark:text-blue-200">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          <div>
            <strong>Tips:</strong>
            <ul className="mt-1 list-inside list-disc space-y-1 ml-2">
              <li>Use clear, descriptive language</li>
              <li>Include domain-specific terms (patient, registration, verification, etc.)</li>
              <li>The system will automatically expand abbreviations (e.g., OTP → One-Time Password)</li>
              <li>Results will be searched across all existing test cases</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      {isLoading && progress > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span>Pipeline Progress</span>
            <span className="font-mono">{Math.round(progress)}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3 pt-2">
        <button
          onClick={onExecute}
          disabled={isLoading || !query.trim()}
          className="flex items-center gap-2 flex-1 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
        >
          {isLoading ? (
            <>
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-muted border-t-current" />
              Processing...
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              Execute Pipeline
            </>
          )}
        </button>

        <button
          onClick={onReset}
          disabled={isLoading}
          className="flex items-center gap-2 rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
        >
          <RotateCcw className="h-4 w-4" />
          Reset
        </button>
      </div>
    </div>
  );
}

export default QueryInput;

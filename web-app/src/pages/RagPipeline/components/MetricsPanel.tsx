/**
 * Metrics Panel Component
 * Displays real-time metrics and statistics
 */

import { TrendingUp, Zap, BarChart3, AlertCircle } from 'lucide-react';
import type { RagPipelineResult } from '@/types';

interface MetricsPanelProps {
  result: RagPipelineResult | null;
  isProcessing: boolean;
  progress: number;
}

function StatCard({
  label,
  value,
  unit = '',
  icon: Icon,
  color = 'text-blue-500',
}: {
  label: string;
  value: string | number;
  unit?: string;
  icon: React.ReactNode;
  color?: string;
}) {
  return (
    <div className="rounded-lg border bg-card p-3">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="mt-1 font-mono text-lg font-semibold">
            {value}
            {unit && <span className="text-xs font-normal text-muted-foreground ml-1">{unit}</span>}
          </p>
        </div>
        <div className={`flex-shrink-0 ${color}`}>{Icon}</div>
      </div>
    </div>
  );
}

export function MetricsPanel({
  result,
  isProcessing,
  progress,
}: MetricsPanelProps) {
  // Calculate execution time in seconds
  let executionTime = 0;
  if (result?.timing.startTime && result?.timing.endTime) {
    executionTime = (result.timing.endTime - result.timing.startTime) / 1000;
  }

  return (
    <div className="space-y-4">
      {/* Status Card */}
      <div className="rounded-lg border bg-card p-4">
        <div className="flex items-center gap-2 mb-3">
          <Zap className="h-5 w-5 text-yellow-500" />
          <h4 className="font-semibold text-sm">Status</h4>
        </div>

        {isProcessing ? (
          <div className="space-y-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="h-2.5 w-2.5 rounded-full bg-blue-500 animate-pulse" />
                <span className="text-sm font-medium">Processing</span>
              </div>
              <p className="text-xs text-muted-foreground">Pipeline is running...</p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span>Overall Progress</span>
                <span className="font-mono">{Math.round(progress)}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-primary transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        ) : result ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              {result.status === 'success' ? (
                <>
                  <div className="h-2.5 w-2.5 rounded-full bg-green-500" />
                  <span className="text-sm font-medium text-green-600 dark:text-green-400">
                    Completed
                  </span>
                </>
              ) : (
                <>
                  <div className="h-2.5 w-2.5 rounded-full bg-destructive" />
                  <span className="text-sm font-medium text-destructive">Failed</span>
                </>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Execution time: <strong>{executionTime.toFixed(2)}s</strong>
            </p>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-muted-foreground">
            <AlertCircle className="h-4 w-4" />
            <span className="text-sm">Ready to execute</span>
          </div>
        )}
      </div>

      {/* Metrics Grid */}
      {result && (
        <>
          <div className="space-y-3">
            <h4 className="flex items-center gap-2 font-semibold text-sm">
              <BarChart3 className="h-4 w-4" />
              Key Metrics
            </h4>

            <StatCard
              label="Search Results"
              value={result.stats.totalSearchResults}
              icon={<TrendingUp className="h-4 w-4" />}
              color="text-blue-500"
            />

            <StatCard
              label="Relevant Results"
              value={result.stats.relevantResults}
              icon={<TrendingUp className="h-4 w-4" />}
              color="text-green-500"
            />

            <StatCard
              label="Duplicates Removed"
              value={result.stats.duplicatesRemoved}
              icon={<AlertCircle className="h-4 w-4" />}
              color="text-yellow-500"
            />

            <StatCard
              label="Avg Similarity"
              value={result.stats.averageSimilarity.toFixed(3)}
              icon={<TrendingUp className="h-4 w-4" />}
              color="text-purple-500"
            />

            <StatCard
              label="Generated Test Cases"
              value={result.stats.generatedTestCases}
              icon={<Zap className="h-4 w-4" />}
              color="text-orange-500"
            />
          </div>

          {/* Cost Analysis */}
          <div className="rounded-lg border bg-card p-4">
            <div className="space-y-2 text-sm">
              <h4 className="font-semibold mb-2">Cost Analysis</h4>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Preprocessing:</span>
                <span className="font-mono font-semibold">
                  ${result.costs.preprocessing.toFixed(4)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Generation:</span>
                <span className="font-mono font-semibold">
                  ${result.costs.generation.toFixed(4)}
                </span>
              </div>
              <div className="border-t pt-2 flex items-center justify-between">
                <span className="font-semibold">Total Cost:</span>
                <span className="font-mono font-bold text-base">
                  ${result.costs.total.toFixed(4)}
                </span>
              </div>
            </div>
          </div>

          {/* Timing Breakdown */}
          <div className="rounded-lg border bg-card p-4">
            <div className="space-y-2 text-sm">
              <h4 className="font-semibold mb-2">Timing Breakdown</h4>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Search Time:</span>
                <span className="font-mono font-semibold">{result.timing.searchTime}ms</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Reranking Time:</span>
                <span className="font-mono font-semibold">{result.timing.rerankTime}ms</span>
              </div>
              <div className="border-t pt-2 flex items-center justify-between">
                <span className="font-semibold">Total Time:</span>
                <span className="font-mono font-bold">
                  {((result.timing.endTime - result.timing.startTime) / 1000).toFixed(2)}s
                </span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default MetricsPanel;

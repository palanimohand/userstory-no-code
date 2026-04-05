/**
 * Workflow Steps Component
 * Displays the 10-step RAG pipeline progress
 */

import {
  CheckCircle2,
  AlertCircle,
  Clock,
  Zap,
  Search,
  Target,
  Filter,
  FileText,
  Lightbulb,
  Brain,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { WorkflowStep } from '@/types';

interface WorkflowStepsProps {
  steps: WorkflowStep[];
  progress: number;
  isProcessing: boolean;
}

const iconMap: Record<string, React.ReactNode> = {
  input: <Check className="h-5 w-5" />,
  settings: <Zap className="h-5 w-5" />,
  search: <Search className="h-5 w-5" />,
  target: <Target className="h-5 w-5" />,
  filter: <Filter className="h-5 w-5" />,
  document: <FileText className="h-5 w-5" />,
  template: <Lightbulb className="h-5 w-5" />,
  brain: <Brain className="h-5 w-5" />,
  check: <ShieldCheck className="h-5 w-5" />,
  success: <Sparkles className="h-5 w-5" />,
};

function getStepStatusIcon(status: string) {
  switch (status) {
    case 'completed':
      return <CheckCircle2 className="h-5 w-5 text-green-500" />;
    case 'running':
      return <Clock className="h-5 w-5 text-blue-500 animate-spin" />;
    case 'failed':
      return <AlertCircle className="h-5 w-5 text-destructive" />;
    case 'warning':
      return <AlertCircle className="h-5 w-5 text-yellow-500" />;
    default:
      return <Clock className="h-5 w-5 text-muted-foreground" />;
  }
}

function getStepStatusClass(status: string): string {
  switch (status) {
    case 'completed':
      return 'bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800';
    case 'running':
      return 'bg-blue-50 border-blue-200 dark:bg-blue-950 dark:border-blue-800';
    case 'failed':
      return 'bg-destructive/10 border-destructive/50';
    case 'warning':
      return 'bg-yellow-50 border-yellow-200 dark:bg-yellow-950 dark:border-yellow-800';
    default:
      return 'bg-card border-border';
  }
}

function Check({ className }: { className: string }) {
  return <CheckCircle2 className={className} />;
}

export function WorkflowSteps({
  steps,
  progress,
  isProcessing,
}: WorkflowStepsProps) {
  return (
    <div className="space-y-4 rounded-lg border bg-card p-6">
      <div className="flex items-center gap-2">
        <Zap className="h-5 w-5 text-yellow-500" />
        <h3 className="font-semibold">Workflow Progress</h3>
        <span className="ml-auto text-sm text-muted-foreground">
          {steps.filter((s) => s.status === 'completed').length}/{steps.length} steps
        </span>
      </div>

      <div className="space-y-3">
        {steps.map((step, index) => (
          <div key={step.id} className="space-y-2">
            {/* Step Header */}
            <div className={`rounded-lg border p-4 transition-all ${getStepStatusClass(step.status)}`}>
              <div className="flex items-start gap-3">
                {/* Status Icon */}
                <div className="mt-0.5 flex-shrink-0">
                  {getStepStatusIcon(step.status)}
                </div>

                {/* Step Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                      {step.id}
                    </span>
                    <h4 className="font-semibold text-sm">{step.name}</h4>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{step.description}</p>

                  {/* Metadata Display */}
                  {step.metadata && (
                    <div className="mt-2 grid grid-cols-2 gap-2 text-xs sm:grid-cols-3 md:grid-cols-4">
                      {Object.entries(step.metadata).map(([key, value]) => (
                        <div key={key} className="rounded bg-background/50 px-2 py-1">
                          <div className="font-mono text-foreground/70">
                            {key}: <span className="font-semibold text-foreground">{value}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Progress Indicator (for running steps) */}
                {step.status === 'running' && step.progress !== undefined && (
                  <div className="flex-shrink-0 text-right">
                    <div className="text-xs font-mono text-foreground">{step.progress}%</div>
                  </div>
                )}
              </div>

              {/* Step Progress Bar */}
              {step.status === 'running' && (
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-background">
                  <div
                    className="h-full bg-primary transition-all duration-300"
                    style={{ width: `${(step.progress || 0) * 10}%` }}
                  />
                </div>
              )}
            </div>

            {/* Connector Line */}
            {index < steps.length - 1 && (
              <div
                className={`mx-2.5 h-2 w-0.5 ${
                  step.status === 'completed'
                    ? 'bg-green-400'
                    : step.status === 'failed'
                      ? 'bg-destructive'
                      : 'bg-muted'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Overall Program Details */}
      {isProcessing && (
        <div className="mt-4 rounded-md bg-blue-50 p-3 text-xs dark:bg-blue-950">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-blue-700 dark:text-blue-200">
              <Clock className="h-4 w-4" />
              <span>
                <strong>Processing:</strong> Pipeline is running through all 10 steps. This typically takes 2-5 minutes.
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default WorkflowSteps;

import { WizardStep } from '@/types/payequity';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const steps = [
  { step: 0, label: 'Daten Upload' },
  { step: 1, label: 'Jobarchitektur' },
  { step: 2, label: 'Vergleichsgruppen' },
  { step: 3, label: 'Kriterien' },
  { step: 4, label: 'Skalen' },
  { step: 5, label: 'Profile' },
  { step: 6, label: 'Dashboard' },
];

interface ProgressBarProps {
  currentStep: WizardStep;
  onStepClick?: (step: WizardStep) => void;
}

export function ProgressBar({ currentStep, onStepClick }: ProgressBarProps) {
  return (
    <div className="w-full bg-card border-b border-border px-6 py-4">
      <div className="flex items-center justify-between">
        {steps.map(({ step, label }, index) => (
          <div key={step} className="flex items-center">
            <button
              onClick={() => onStepClick?.(step as WizardStep)}
              disabled={step > currentStep}
              className={cn(
                "flex flex-col items-center gap-2 transition-all",
                step <= currentStep ? "cursor-pointer" : "cursor-not-allowed opacity-50"
              )}
            >
              <div
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold transition-all",
                  step < currentStep && "bg-success text-success-foreground",
                  step === currentStep && "bg-primary text-primary-foreground ring-4 ring-primary/20",
                  step > currentStep && "bg-muted text-muted-foreground"
                )}
              >
                {step < currentStep ? (
                  <Check className="h-5 w-5" />
                ) : (
                  step
                )}
              </div>
              <span
                className={cn(
                  "text-xs font-medium",
                  step === currentStep ? "text-primary" : "text-muted-foreground"
                )}
              >
                {label}
              </span>
            </button>
            {index < steps.length - 1 && (
              <div
                className={cn(
                  "mx-4 h-0.5 w-16 lg:w-24",
                  step < currentStep ? "bg-success" : "bg-muted"
                )}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

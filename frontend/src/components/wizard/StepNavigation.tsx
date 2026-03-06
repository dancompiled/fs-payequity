import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { WizardStep } from '@/types/payequity';

interface StepNavigationProps {
  currentStep: WizardStep;
  onBack: () => void;
  onNext: () => void;
  nextLabel?: string;
  isNextDisabled?: boolean;
}

export function StepNavigation({
  currentStep,
  onBack,
  onNext,
  nextLabel = 'Weiter',
  isNextDisabled = false,
}: StepNavigationProps) {
  return (
    <div className="flex items-center justify-between border-t border-border bg-card px-6 py-4">
      <Button
        variant="outline"
        onClick={onBack}
        disabled={currentStep === 0}
        className="gap-2"
      >
        <ChevronLeft className="h-4 w-4" />
        Zurück
      </Button>
      <div className="text-sm text-muted-foreground">
        Schritt {currentStep + 1} von 5
      </div>
      <Button onClick={onNext} disabled={isNextDisabled} className="gap-2">
        {nextLabel}
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}

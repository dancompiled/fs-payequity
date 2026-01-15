import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { ProgressBar } from '@/components/wizard/ProgressBar';
import { StepNavigation } from '@/components/wizard/StepNavigation';
import { useWizard } from '@/contexts/WizardContext';
import { WizardStep } from '@/types/payequity';

import Step0Upload from '@/components/wizard/steps/Step0Upload';
import Step1JobArchitecture from '@/components/wizard/steps/Step1JobArchitecture';
import Step2ComparisonGroups from '@/components/wizard/steps/Step2ComparisonGroups';
import Step3CriteriaFramework from '@/components/wizard/steps/Step3CriteriaFramework';
import Step4CriterionScales from '@/components/wizard/steps/Step4CriterionScales';
import Step5JobProfiles from '@/components/wizard/steps/Step5JobProfiles';
import Step6Dashboard from '@/components/wizard/steps/Step6Dashboard';

const stepLabels = [
  'Weiter zu Jobarchitektur',
  'Weiter zu Vergleichsgruppen',
  'Weiter zu Kriterien-Framework',
  'Weiter zu Skalen',
  'Weiter zu Profilen',
  'Weiter zum Dashboard',
  'Report generieren',
];

export default function WizardPage() {
  const { currentStep, setCurrentStep } = useWizard();
  const navigate = useNavigate();

  const handleNext = () => {
    if (currentStep < 6) {
      setCurrentStep((currentStep + 1) as WizardStep);
    } else {
      navigate('/report');
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep((currentStep - 1) as WizardStep);
    }
  };

  const handleStepClick = (step: WizardStep) => {
    if (step <= currentStep) {
      setCurrentStep(step);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return <Step0Upload />;
      case 1:
        return <Step1JobArchitecture />;
      case 2:
        return <Step2ComparisonGroups />;
      case 3:
        return <Step3CriteriaFramework />;
      case 4:
        return <Step4CriterionScales />;
      case 5:
        return <Step5JobProfiles />;
      case 6:
        return <Step6Dashboard />;
      default:
        return <Step0Upload />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <ProgressBar currentStep={currentStep} onStepClick={handleStepClick} />
      <main className="flex-1 overflow-auto p-6">
        <div className="animate-fade-in">
          {renderStep()}
        </div>
      </main>
      <StepNavigation
        currentStep={currentStep}
        onBack={handleBack}
        onNext={handleNext}
        nextLabel={stepLabels[currentStep]}
      />
    </div>
  );
}

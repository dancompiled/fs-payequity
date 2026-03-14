import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Header } from '@/components/layout/Header';
import { ProgressBar } from '@/components/wizard/ProgressBar';
import { StepNavigation } from '@/components/wizard/StepNavigation';
import { useWizard } from '@/contexts/WizardContext';
import { WizardStep } from '@/types/payequity';

import Step0Upload from '@/components/wizard/steps/Step0Upload';
import Step1JobArchitecture from '@/components/wizard/steps/Step1JobArchitecture';
import Step3CriteriaFramework from '@/components/wizard/steps/Step3CriteriaFramework';
import Step4CriterionScales from '@/components/wizard/steps/Step4CriterionScales';
import Step5JobProfiles from '@/components/wizard/steps/Step5JobProfiles';

export default function WizardPage() {
  const { t } = useTranslation('wizard');
  const { currentStep, setCurrentStep } = useWizard();
  const navigate = useNavigate();

  const stepLabels = [
    t('nextLabels.toJobArchitecture'),
    t('nextLabels.toScales'),
    t('nextLabels.toCriteria'),
    t('nextLabels.toProfiles'),
    t('nextLabels.finish'),
  ];

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep((currentStep + 1) as WizardStep);
    } else {
      navigate('/dashboard');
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
        return <Step4CriterionScales />;
      case 3:
        return <Step3CriteriaFramework />;
      case 4:
        return <Step5JobProfiles />;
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

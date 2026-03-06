import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Employee, JobFamily, ComparisonGroup, CriterionScale, JobProfile, WizardStep } from '@/types/payequity';

interface WizardContextType {
  currentStep: WizardStep;
  setCurrentStep: (step: WizardStep) => void;
  employees: Employee[];
  setEmployees: (employees: Employee[]) => void;
  jobFamilies: JobFamily[];
  setJobFamilies: (families: JobFamily[]) => void;
  comparisonGroups: ComparisonGroup[];
  setComparisonGroups: (groups: ComparisonGroup[]) => void;
  criteriaScales: CriterionScale[];
  setCriteriaScales: (scales: CriterionScale[]) => void;
  jobProfiles: JobProfile[];
  setJobProfiles: (profiles: JobProfile[]) => void;
  isAuthenticated: boolean;
  setIsAuthenticated: (auth: boolean) => void;
  currentUser: string | null;
  setCurrentUser: (user: string | null) => void;
}

const WizardContext = createContext<WizardContextType | undefined>(undefined);

export function WizardProvider({ children }: { children: ReactNode }) {
  const [currentStep, setCurrentStep] = useState<WizardStep>(0);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [jobFamilies, setJobFamilies] = useState<JobFamily[]>([
    { id: '1', name: 'Engineering', levels: [
      { id: '1-1', name: 'Junior' },
      { id: '1-2', name: 'Mid-Level' },
      { id: '1-3', name: 'Senior' },
      { id: '1-4', name: 'Lead' },
    ]},
    { id: '2', name: 'Sales', levels: [
      { id: '2-1', name: 'Junior' },
      { id: '2-2', name: 'Senior' },
      { id: '2-3', name: 'Manager' },
    ]},
    { id: '3', name: 'HR', levels: [
      { id: '3-1', name: 'Specialist' },
      { id: '3-2', name: 'Manager' },
    ]},
  ]);
  const [comparisonGroups, setComparisonGroups] = useState<ComparisonGroup[]>([]);
  const [criteriaScales, setCriteriaScales] = useState<CriterionScale[]>([]);
  const [jobProfiles, setJobProfiles] = useState<JobProfile[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<string | null>(null);

  return (
    <WizardContext.Provider value={{
      currentStep,
      setCurrentStep,
      employees,
      setEmployees,
      jobFamilies,
      setJobFamilies,
      comparisonGroups,
      setComparisonGroups,
      criteriaScales,
      setCriteriaScales,
      jobProfiles,
      setJobProfiles,
      isAuthenticated,
      setIsAuthenticated,
      currentUser,
      setCurrentUser,
    }}>
      {children}
    </WizardContext.Provider>
  );
}

export function useWizard() {
  const context = useContext(WizardContext);
  if (context === undefined) {
    throw new Error('useWizard must be used within a WizardProvider');
  }
  return context;
}

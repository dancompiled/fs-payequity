export interface Employee {
  id: string;
  gender: 'male' | 'female' | 'diverse';
  position: string;
  jobFamily?: string; // Optional
  jobLevel?: string; // Optional
  organizationUnit?: string; // Neu: Organisationseinheit
  manager?: string; // Neu: Vorgesetzter
  baseSalary: number;
  allowances: number;
  bonuses: number;
  overtimePay: number;
  totalComp: number;
  department?: string;
  country?: string;
}

export interface FieldValidation {
  field: string;
  status: 'valid' | 'warning' | 'error';
  message?: string;
}

export interface RowValidation {
  rowIndex: number;
  employeeId: string;
  fields: FieldValidation[];
  overallStatus: 'valid' | 'warning' | 'error';
}

export interface JobFamily {
  id: string;
  name: string;
  levels: JobLevel[];
}

export interface JobLevel {
  id: string;
  name: string;
  description?: string;
}

export interface ComparisonGroup {
  id: string;
  jobFamily: string;
  jobLevel: string;
  maleCount: number;
  femaleCount: number;
  diverseCount: number;
  gpg: number;
  status: 'green' | 'yellow' | 'red';
}

export interface CriterionScale {
  id: string;
  name: string;
  dimension: 'skills' | 'effort' | 'responsibility' | 'workingConditions';
  scales: {
    level: number;
    description: string;
  }[];
}

export interface JobProfile {
  id: string;
  jobFamily: string;
  jobLevel: string;
  skills: number;
  effort: number;
  responsibility: number;
  workingConditions: number;
}

export interface AuditEvent {
  id: string;
  user: string;
  action: string;
  target: string;
  timestamp: Date;
  eventType: 'upload' | 'edit' | 'delete' | 'generate' | 'login';
}

export type WizardStep = 0 | 1 | 2 | 3 | 4 | 5 | 6;

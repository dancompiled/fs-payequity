import { Employee } from '@/types/payequity';

// Real employee data from uploaded CSV
export const initialEmployeeData: Employee[] = [
  { 
    id: 'EMP001', 
    gender: 'female', 
    position: 'Software Engineer', 
    organizationUnit: 'Engineering', 
    manager: 'Maria Weber', 
    baseSalary: 65000, 
    allowances: 0, 
    bonuses: 0, 
    overtimePay: 0, 
    totalComp: 65000,
    jobFamily: 'Engineering',
    jobLevel: 'Mid-Level',
    department: 'Engineering'
  },
  { 
    id: 'EMP002', 
    gender: 'male', 
    position: 'Junior Sales Manager', 
    organizationUnit: 'Sales', 
    manager: 'Thomas Fischer', 
    baseSalary: 72000, 
    allowances: 0, 
    bonuses: 8000, 
    overtimePay: 0, 
    totalComp: 80000,
    jobFamily: 'Sales',
    jobLevel: 'Junior-Level',
    department: 'Sales'
  },
  { 
    id: 'EMP003', 
    gender: 'male', 
    position: 'Junior Sales Manager', 
    organizationUnit: 'Sales', 
    manager: 'Michael Müller', 
    baseSalary: 6500, 
    allowances: 0, 
    bonuses: 3000, 
    overtimePay: 0, 
    totalComp: 9500,
    jobFamily: 'Sales',
    jobLevel: 'Junior-Level',
    department: 'Sales'
  },
  { 
    id: 'EMP004', 
    gender: 'male', 
    position: 'Senior Software Engineer', 
    organizationUnit: 'Engineering', 
    manager: 'Daniel Huber', 
    baseSalary: 8700, 
    allowances: 0, 
    bonuses: 0, 
    overtimePay: 0, 
    totalComp: 8700,
    jobFamily: 'Engineering',
    jobLevel: 'Senior-Level',
    department: 'Engineering'
  },
  { 
    id: 'EMP005', 
    gender: 'female', 
    position: 'Software Engineer', 
    organizationUnit: 'Engineering', 
    manager: 'Melanie Bauer', 
    baseSalary: 5000, 
    allowances: 0, 
    bonuses: 0, 
    overtimePay: 0, 
    totalComp: 5000,
    jobFamily: 'Engineering',
    jobLevel: 'Mid-Level',
    department: 'Engineering'
  },
  { 
    id: 'EMP006', 
    gender: 'female', 
    position: 'Marketing Manager', 
    organizationUnit: 'Marketing', 
    manager: 'Christina Mayer', 
    baseSalary: 6300, 
    allowances: 0, 
    bonuses: 3000, 
    overtimePay: 0, 
    totalComp: 9300,
    jobFamily: 'Marketing',
    jobLevel: 'Manager-Level',
    department: 'Marketing'
  },
  { 
    id: 'EMP007', 
    gender: 'female', 
    position: 'Social Media Manager', 
    organizationUnit: 'Marketing', 
    manager: 'Lisa Obermayer', 
    baseSalary: 5000, 
    allowances: 0, 
    bonuses: 0, 
    overtimePay: 0, 
    totalComp: 5000,
    jobFamily: 'Marketing',
    jobLevel: 'Manager-Level',
    department: 'Marketing'
  },
  { 
    id: 'EMP008', 
    gender: 'male', 
    position: 'Marketing Manager', 
    organizationUnit: 'Marketing', 
    manager: 'David Grassl', 
    baseSalary: 5000, 
    allowances: 0, 
    bonuses: 4000, 
    overtimePay: 0, 
    totalComp: 9000,
    jobFamily: 'HR',
    jobLevel: 'Head-Level',
    department: 'Marketing'
  },
  { 
    id: 'EMP009', 
    gender: 'male', 
    position: 'Head of HR', 
    organizationUnit: 'HR', 
    manager: 'Fabian Pickl', 
    baseSalary: 7500, 
    allowances: 0, 
    bonuses: 2000, 
    overtimePay: 1000, 
    totalComp: 10500,
    jobFamily: 'HR',
    jobLevel: 'Head-Level',
    department: 'HR'
  },
  { 
    id: 'EMP010', 
    gender: 'male', 
    position: 'HR Manager', 
    organizationUnit: 'HR', 
    manager: 'Thomas Hauser', 
    baseSalary: 5200, 
    allowances: 0, 
    bonuses: 0, 
    overtimePay: 500, 
    totalComp: 5700,
    jobFamily: 'HR',
    jobLevel: 'Manager-Level',
    department: 'HR'
  },
  { 
    id: 'EMP011', 
    gender: 'female', 
    position: 'Junior Sales Manager', 
    organizationUnit: 'Sales', 
    manager: 'Stefanie Lang', 
    baseSalary: 5000, 
    allowances: 0, 
    bonuses: 2000, 
    overtimePay: 0, 
    totalComp: 7000,
    jobFamily: 'Sales',
    jobLevel: 'Junior-Level',
    department: 'Sales'
  },
  { 
    id: 'EMP012', 
    gender: 'male', 
    position: 'Software Engineer', 
    organizationUnit: 'Engineering', 
    manager: 'Johannes Tauber', 
    baseSalary: 5000, 
    allowances: 0, 
    bonuses: 0, 
    overtimePay: 0, 
    totalComp: 5000,
    jobFamily: 'Engineering',
    jobLevel: 'Mid-Level',
    department: 'Engineering'
  },
  { 
    id: 'EMP013', 
    gender: 'female', 
    position: 'HR Manager', 
    organizationUnit: 'HR', 
    manager: 'Simone Nuss', 
    baseSalary: 6000, 
    allowances: 0, 
    bonuses: 0, 
    overtimePay: 0, 
    totalComp: 6000,
    jobFamily: 'HR',
    jobLevel: 'Manager-Level',
    department: 'HR'
  },
  { 
    id: 'EMP014', 
    gender: 'female', 
    position: 'Teamlead Sales', 
    organizationUnit: 'Sales', 
    manager: 'Nathalie Enzinger', 
    baseSalary: 8000, 
    allowances: 0, 
    bonuses: 5000, 
    overtimePay: 0, 
    totalComp: 13000,
    jobFamily: 'Sales',
    jobLevel: 'Lead-Level',
    department: 'Sales'
  },
];

// Helper function to calculate comparison groups from employee data
export interface ComparisonGroupData {
  name: string;
  jobFamily: string;
  jobLevel: string;
  employees: number;
  maleCount: number;
  femaleCount: number;
  diverseCount: number;
  meanGpg: number;
  medianGpg: number;
  status: 'green' | 'yellow' | 'red';
  maleAvgComp: number;
  femaleAvgComp: number;
}

export function calculateComparisonGroups(employees: Employee[]): ComparisonGroupData[] {
  // Group employees by jobFamily + jobLevel
  const groups = new Map<string, Employee[]>();
  
  employees.forEach(emp => {
    const key = `${emp.jobFamily || 'Unbekannt'}|${emp.jobLevel || 'Unbekannt'}`;
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key)!.push(emp);
  });

  const comparisonGroups: ComparisonGroupData[] = [];

  groups.forEach((groupEmployees, key) => {
    const [jobFamily, jobLevel] = key.split('|');
    
    const males = groupEmployees.filter(e => e.gender === 'male');
    const females = groupEmployees.filter(e => e.gender === 'female');
    const diverse = groupEmployees.filter(e => e.gender === 'diverse');

    // Calculate average compensation
    const maleAvg = males.length > 0 
      ? males.reduce((sum, e) => sum + e.totalComp, 0) / males.length 
      : 0;
    const femaleAvg = females.length > 0 
      ? females.reduce((sum, e) => sum + e.totalComp, 0) / females.length 
      : 0;

    // Calculate GPG (positive = men earn more)
    let meanGpg = 0;
    if (maleAvg > 0 && femaleAvg > 0) {
      meanGpg = ((maleAvg - femaleAvg) / maleAvg) * 100;
    }

    // Calculate Median GPG
    const getMedCompensation = (emps: Employee[]) => {
      if (emps.length === 0) return 0;
      const sorted = [...emps].sort((a, b) => a.totalComp - b.totalComp);
      const mid = Math.floor(sorted.length / 2);
      return sorted.length % 2 !== 0 
        ? sorted[mid].totalComp 
        : (sorted[mid - 1].totalComp + sorted[mid].totalComp) / 2;
    };

    const maleMedian = getMedCompensation(males);
    const femaleMedian = getMedCompensation(females);
    
    let medianGpg = 0;
    if (maleMedian > 0 && femaleMedian > 0) {
      medianGpg = ((maleMedian - femaleMedian) / maleMedian) * 100;
    }

    // Determine status
    const absGpg = Math.abs(meanGpg);
    let status: 'green' | 'yellow' | 'red' = 'green';
    if (absGpg >= 5) {
      status = 'red';
    } else if (absGpg >= 3) {
      status = 'yellow';
    }

    comparisonGroups.push({
      name: `${jobFamily} ${jobLevel}`.trim(),
      jobFamily,
      jobLevel,
      employees: groupEmployees.length,
      maleCount: males.length,
      femaleCount: females.length,
      diverseCount: diverse.length,
      meanGpg: Math.round(meanGpg * 10) / 10,
      medianGpg: Math.round(medianGpg * 10) / 10,
      status,
      maleAvgComp: Math.round(maleAvg),
      femaleAvgComp: Math.round(femaleAvg),
    });
  });

  return comparisonGroups.sort((a, b) => a.name.localeCompare(b.name));
}

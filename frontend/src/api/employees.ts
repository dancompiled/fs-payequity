import { api } from "./client";

export interface ApiEmployee {
  id: string;
  employee_code: string;
  gender: "male" | "female" | "diverse";
  position: string;
  job_family: string | null;
  job_level: string | null;
  job_family_id: string | null;
  job_level_id: string | null;
  organization_unit: string | null;
  manager: string | null;
  base_salary: string;
  allowances: string;
  bonuses: string;
  overtime_pay: string;
  total_compensation: string;
  department: string | null;
  country: string | null;
  hire_date: string | null;
  is_active: boolean;
  salary_histories?: any[];
  job_histories?: any[];
}

export interface EmployeeFilters {
  search?: string;
  gender?: string;
  job_family_id?: string;
  job_level_id?: string;
}

export function fetchEmployees(filters?: EmployeeFilters): Promise<ApiEmployee[]> {
  const params = new URLSearchParams();
  if (filters?.search) params.set("search", filters.search);
  if (filters?.gender) params.set("gender", filters.gender);
  if (filters?.job_family_id) params.set("job_family_id", filters.job_family_id);
  if (filters?.job_level_id) params.set("job_level_id", filters.job_level_id);
  const qs = params.toString();
  return api.get<ApiEmployee[]>(`/employees${qs ? `?${qs}` : ""}`);
}

export function fetchEmployee(id: string): Promise<ApiEmployee> {
  return api.get<ApiEmployee>(`/employees/${id}`);
}

export function createEmployee(data: Record<string, any>): Promise<ApiEmployee> {
  return api.post<ApiEmployee>("/employees", { employee: data });
}

export function updateEmployee(id: string, data: Record<string, any>): Promise<ApiEmployee> {
  return api.patch<ApiEmployee>(`/employees/${id}`, { employee: data });
}

export function deleteEmployee(id: string): Promise<void> {
  return api.delete(`/employees/${id}`);
}

export function importEmployeesCsv(file: File): Promise<any> {
  const formData = new FormData();
  formData.append("file", file);
  return api.post("/employees/import_csv", formData);
}

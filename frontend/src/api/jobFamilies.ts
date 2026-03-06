import { api } from "./client";

export interface ApiJobLevel {
  id: string;
  name: string;
  description: string | null;
  salary_band_min: string | null;
  salary_band_max: string | null;
  sort_order: number;
  job_family_id: string;
}

export interface ApiJobFamily {
  id: string;
  name: string;
  description: string | null;
  sort_order: number;
  job_levels: ApiJobLevel[];
}

export function fetchJobFamilies(): Promise<ApiJobFamily[]> {
  return api.get<ApiJobFamily[]>("/job_families");
}

export function fetchJobFamily(id: string): Promise<ApiJobFamily> {
  return api.get<ApiJobFamily>(`/job_families/${id}`);
}

export function createJobFamily(data: { name: string; description?: string }): Promise<ApiJobFamily> {
  return api.post<ApiJobFamily>("/job_families", { job_family: data });
}

export function updateJobFamily(id: string, data: Record<string, any>): Promise<ApiJobFamily> {
  return api.patch<ApiJobFamily>(`/job_families/${id}`, { job_family: data });
}

export function deleteJobFamily(id: string): Promise<void> {
  return api.delete(`/job_families/${id}`);
}

export function createJobLevel(familyId: string, data: { name: string; description?: string }): Promise<ApiJobLevel> {
  return api.post<ApiJobLevel>(`/job_families/${familyId}/job_levels`, { job_level: data });
}

export function updateJobLevel(id: string, data: Record<string, any>): Promise<ApiJobLevel> {
  return api.patch<ApiJobLevel>(`/job_levels/${id}`, { job_level: data });
}

export function deleteJobLevel(id: string): Promise<void> {
  return api.delete(`/job_levels/${id}`);
}

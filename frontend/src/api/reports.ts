import { api } from "./client";

export interface ApiReport {
  id: string;
  title: string;
  report_period: string;
  format: string;
  sections: string[];
  job_family_scope: string[] | null;
  status: string;
  file_path: string | null;
  file_size_bytes: number | null;
  generated_at: string | null;
  generated_by: string;
  created_at: string;
}

export function fetchReports(): Promise<ApiReport[]> {
  return api.get<ApiReport[]>("/reports");
}

export function createReport(data: Record<string, any>): Promise<ApiReport> {
  return api.post<ApiReport>("/reports", { report: data });
}

export function deleteReport(id: string): Promise<void> {
  return api.delete(`/reports/${id}`);
}

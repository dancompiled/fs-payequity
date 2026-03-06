import { api } from "./client";

export interface ApiComparisonGroup {
  id: string;
  job_family: string;
  job_level: string;
  report_period: string;
  male_count: number;
  female_count: number;
  diverse_count: number;
  mean_gpg: string;
  median_gpg: string | null;
  male_avg_salary: string | null;
  female_avg_salary: string | null;
  status: "green" | "yellow" | "red";
  computed_at: string;
}

export function fetchComparisonGroups(reportPeriod?: string): Promise<ApiComparisonGroup[]> {
  const qs = reportPeriod ? `?report_period=${reportPeriod}` : "";
  return api.get<ApiComparisonGroup[]>(`/comparison_groups${qs}`);
}

export function computeComparisonGroups(reportPeriod?: string): Promise<ApiComparisonGroup[]> {
  return api.post<ApiComparisonGroup[]>("/comparison_groups/compute", { report_period: reportPeriod });
}

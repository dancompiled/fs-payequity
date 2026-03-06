import { api } from "./client";

export interface ApiSubCriterion {
  id: string;
  name: string;
  description: string | null;
  is_legal: boolean;
  is_editable: boolean;
  scope: string;
  sort_order: number;
  dimension_id: string;
}

export interface ApiCriteriaLevel {
  id: string;
  level: number;
  title: string;
  description: string | null;
  dimension_id: string;
}

export interface ApiCriteriaDimension {
  id: string;
  key: string;
  name: string;
  description: string | null;
  sort_order: number;
  sub_criteria: ApiSubCriterion[];
  levels: ApiCriteriaLevel[];
}

export function fetchCriteriaDimensions(): Promise<ApiCriteriaDimension[]> {
  return api.get<ApiCriteriaDimension[]>("/criteria_dimensions");
}

export function updateCriteriaDimension(id: string, data: Record<string, any>): Promise<ApiCriteriaDimension> {
  return api.patch<ApiCriteriaDimension>(`/criteria_dimensions/${id}`, { criteria_dimension: data });
}

export function createSubCriterion(dimensionId: string, data: Record<string, any>): Promise<ApiSubCriterion> {
  return api.post<ApiSubCriterion>(`/criteria_dimensions/${dimensionId}/sub_criteria`, { sub_criterion: data });
}

export function updateSubCriterion(id: string, data: Record<string, any>): Promise<ApiSubCriterion> {
  return api.patch<ApiSubCriterion>(`/sub_criteria/${id}`, { sub_criterion: data });
}

export function deleteSubCriterion(id: string): Promise<void> {
  return api.delete(`/sub_criteria/${id}`);
}

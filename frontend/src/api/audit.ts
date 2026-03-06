import { api } from "./client";

export interface ApiAuditEvent {
  id: string;
  event_type: string;
  action: string;
  target: string | null;
  target_entity_type: string | null;
  target_entity_id: string | null;
  metadata: any;
  ip_address: string | null;
  user: string | null;
  created_at: string;
}

export interface ApiAuditDocument {
  id: string;
  filename: string;
  file_path: string;
  file_size_bytes: number;
  mime_type: string;
  description: string | null;
  uploaded_by: string;
  created_at: string;
}

export interface AuditEventFilters {
  event_type?: string;
  user_id?: string;
  search?: string;
  limit?: number;
}

export function fetchAuditEvents(filters?: AuditEventFilters): Promise<ApiAuditEvent[]> {
  const params = new URLSearchParams();
  if (filters?.event_type) params.set("event_type", filters.event_type);
  if (filters?.user_id) params.set("user_id", filters.user_id);
  if (filters?.search) params.set("search", filters.search);
  if (filters?.limit) params.set("limit", String(filters.limit));
  const qs = params.toString();
  return api.get<ApiAuditEvent[]>(`/audit_events${qs ? `?${qs}` : ""}`);
}

export function fetchAuditDocuments(): Promise<ApiAuditDocument[]> {
  return api.get<ApiAuditDocument[]>("/audit_documents");
}

export function createAuditDocument(data: Record<string, any>): Promise<ApiAuditDocument> {
  return api.post<ApiAuditDocument>("/audit_documents", { audit_document: data });
}

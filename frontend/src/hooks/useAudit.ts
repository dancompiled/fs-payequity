import { useQuery } from '@tanstack/react-query';
import { fetchAuditEvents, fetchAuditDocuments, AuditEventFilters } from '@/api/audit';

export function useAuditEvents(filters?: AuditEventFilters) {
  return useQuery({
    queryKey: ['auditEvents', filters],
    queryFn: () => fetchAuditEvents(filters),
  });
}

export function useAuditDocuments() {
  return useQuery({
    queryKey: ['auditDocuments'],
    queryFn: fetchAuditDocuments,
  });
}

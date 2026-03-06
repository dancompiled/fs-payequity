import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchReports, createReport, deleteReport } from '@/api/reports';

export function useReports() {
  return useQuery({
    queryKey: ['reports'],
    queryFn: fetchReports,
  });
}

export function useCreateReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createReport,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reports'] }),
  });
}

export function useDeleteReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteReport,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reports'] }),
  });
}

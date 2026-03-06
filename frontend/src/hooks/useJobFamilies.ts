import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchJobFamilies, createJobFamily, updateJobFamily, deleteJobFamily, createJobLevel, updateJobLevel, deleteJobLevel } from '@/api/jobFamilies';

export function useJobFamilies() {
  return useQuery({
    queryKey: ['jobFamilies'],
    queryFn: fetchJobFamilies,
  });
}

export function useCreateJobFamily() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createJobFamily,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['jobFamilies'] }),
  });
}

export function useUpdateJobFamily() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Record<string, any> }) => updateJobFamily(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['jobFamilies'] }),
  });
}

export function useDeleteJobFamily() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteJobFamily,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['jobFamilies'] }),
  });
}

export function useCreateJobLevel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ familyId, data }: { familyId: string; data: { name: string; description?: string } }) =>
      createJobLevel(familyId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['jobFamilies'] }),
  });
}

export function useUpdateJobLevel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Record<string, any> }) => updateJobLevel(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['jobFamilies'] }),
  });
}

export function useDeleteJobLevel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteJobLevel,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['jobFamilies'] }),
  });
}

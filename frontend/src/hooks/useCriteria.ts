import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchCriteriaDimensions, updateCriteriaDimension, createSubCriterion, updateSubCriterion, deleteSubCriterion } from '@/api/criteria';

export function useCriteriaDimensions() {
  return useQuery({
    queryKey: ['criteriaDimensions'],
    queryFn: fetchCriteriaDimensions,
  });
}

export function useUpdateCriteriaDimension() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Record<string, any> }) => updateCriteriaDimension(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['criteriaDimensions'] }),
  });
}

export function useCreateSubCriterion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ dimensionId, data }: { dimensionId: string; data: Record<string, any> }) =>
      createSubCriterion(dimensionId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['criteriaDimensions'] }),
  });
}

export function useUpdateSubCriterion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Record<string, any> }) => updateSubCriterion(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['criteriaDimensions'] }),
  });
}

export function useDeleteSubCriterion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteSubCriterion,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['criteriaDimensions'] }),
  });
}

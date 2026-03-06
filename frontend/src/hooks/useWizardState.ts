import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchWizardState, updateWizardState } from '@/api/wizard';

export function useWizardState() {
  return useQuery({
    queryKey: ['wizardState'],
    queryFn: fetchWizardState,
  });
}

export function useUpdateWizardState() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateWizardState,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['wizardState'] }),
  });
}

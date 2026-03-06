import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchComparisonGroups, computeComparisonGroups } from '@/api/comparisonGroups';

export function useComparisonGroups(reportPeriod?: string) {
  return useQuery({
    queryKey: ['comparisonGroups', reportPeriod],
    queryFn: () => fetchComparisonGroups(reportPeriod),
  });
}

export function useComputeComparisonGroups() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: computeComparisonGroups,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['comparisonGroups'] }),
  });
}

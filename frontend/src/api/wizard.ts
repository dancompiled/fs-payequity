import { api } from "./client";

export interface ApiWizardState {
  id: string;
  current_step: number;
  is_completed: boolean;
  step_data: any;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export function fetchWizardState(): Promise<ApiWizardState> {
  return api.get<ApiWizardState>("/wizard_state");
}

export function updateWizardState(data: Record<string, any>): Promise<ApiWizardState> {
  return api.patch<ApiWizardState>("/wizard_state", { wizard_state: data });
}

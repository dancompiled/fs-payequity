class WizardStateBlueprint < Blueprinter::Base
  identifier :id
  fields :current_step, :is_completed, :step_data, :completed_at, :created_at, :updated_at
end

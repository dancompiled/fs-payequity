class CompanyBlueprint < Blueprinter::Base
  identifier :id
  fields :name, :slug, :industry, :country, :employee_threshold, :is_active
end

class JobLevelBlueprint < Blueprinter::Base
  identifier :id
  fields :name, :description, :salary_band_min, :salary_band_max, :sort_order, :job_family_id
end

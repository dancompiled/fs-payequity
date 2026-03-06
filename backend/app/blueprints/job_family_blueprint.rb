class JobFamilyBlueprint < Blueprinter::Base
  identifier :id
  fields :name, :description, :sort_order

  view :with_levels do
    association :job_levels, blueprint: JobLevelBlueprint
  end
end

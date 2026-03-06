class CriteriaDimensionBlueprint < Blueprinter::Base
  identifier :id
  fields :key, :name, :description, :sort_order

  association :sub_criteria, blueprint: SubCriterionBlueprint
  association :criteria_levels, blueprint: CriteriaLevelBlueprint, name: :levels
end

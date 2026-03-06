class SubCriterionBlueprint < Blueprinter::Base
  identifier :id
  fields :name, :description, :is_legal, :is_editable, :scope, :sort_order, :dimension_id
end

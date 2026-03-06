class ProfileEvaluationBlueprint < Blueprinter::Base
  identifier :id
  fields :value, :evaluated_at, :profile_id, :sub_criterion_id

  field :evaluated_by do |pe|
    pe.evaluated_by&.full_name
  end
end

class RequirementsProfileBlueprint < Blueprinter::Base
  identifier :id
  fields :description, :total_score, :pending_manager_review, :created_at, :updated_at

  field :job_family do |rp|
    rp.job_family&.name
  end

  field :job_level do |rp|
    rp.job_level&.name
  end

  field :job_family_id do |rp|
    rp.job_family_id
  end

  field :job_level_id do |rp|
    rp.job_level_id
  end

  field :updated_by do |rp|
    rp.updated_by&.full_name
  end

  view :with_evaluations do
    association :profile_evaluations, blueprint: ProfileEvaluationBlueprint, name: :evaluations
  end
end

class RequirementsProfile < ApplicationRecord
  acts_as_tenant :company

  belongs_to :job_family
  belongs_to :job_level
  belongs_to :updated_by, class_name: "User", optional: true
  has_many :profile_evaluations, foreign_key: :profile_id, dependent: :destroy
  has_many :manager_review_requests, foreign_key: :profile_id, dependent: :destroy

  validates :job_family_id, uniqueness: { scope: [:company_id, :job_level_id] }

  def compute_total_score!
    evals = profile_evaluations.includes(sub_criterion: :dimension)
    return if evals.empty?

    dimension_scores = evals.group_by { |e| e.sub_criterion.dimension_id }.map do |_, group|
      group.sum(&:value).to_f / group.size
    end

    update!(total_score: dimension_scores.sum / dimension_scores.size)
  end
end

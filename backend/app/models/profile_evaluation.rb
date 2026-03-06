class ProfileEvaluation < ApplicationRecord
  belongs_to :profile, class_name: "RequirementsProfile"
  belongs_to :sub_criterion
  belongs_to :evaluated_by, class_name: "User", optional: true

  validates :value, presence: true, inclusion: { in: 1..5 }
  validates :sub_criterion_id, uniqueness: { scope: :profile_id }
end

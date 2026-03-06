class CriteriaDimension < ApplicationRecord
  acts_as_tenant :company

  enum :key, { skills: 0, effort: 1, responsibility: 2, working_conditions: 3 }

  has_many :criteria_levels, foreign_key: :dimension_id, dependent: :destroy
  has_many :sub_criteria, foreign_key: :dimension_id, dependent: :destroy

  validates :key, presence: true, uniqueness: { scope: :company_id }
  validates :name, presence: true
end

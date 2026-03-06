class JobLevel < ApplicationRecord
  belongs_to :job_family

  has_many :employees, dependent: :nullify
  has_many :requirements_profiles, dependent: :destroy
  has_many :comparison_groups, dependent: :destroy

  validates :name, presence: true, uniqueness: { scope: :job_family_id }
  validates :salary_band_min, numericality: { greater_than_or_equal_to: 0 }, allow_nil: true
  validates :salary_band_max, numericality: { greater_than_or_equal_to: 0 }, allow_nil: true
end

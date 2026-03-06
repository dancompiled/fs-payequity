class JobFamily < ApplicationRecord
  acts_as_tenant :company

  has_many :job_levels, dependent: :destroy
  has_many :employees, dependent: :nullify
  has_many :requirements_profiles, dependent: :destroy
  has_many :comparison_groups, dependent: :destroy

  validates :name, presence: true, uniqueness: { scope: :company_id }
end

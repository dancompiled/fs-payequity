class ComparisonGroup < ApplicationRecord
  acts_as_tenant :company

  belongs_to :job_family
  belongs_to :job_level

  enum :status, { green: 0, yellow: 1, red: 2 }

  validates :report_period, presence: true
  validates :mean_gpg, presence: true
  validates :computed_at, presence: true
end

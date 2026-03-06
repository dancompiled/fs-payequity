class JobHistory < ApplicationRecord
  belongs_to :employee
  belongs_to :job_family, optional: true
  belongs_to :job_level, optional: true

  validates :position, presence: true
  validates :start_date, presence: true
end

class Employee < ApplicationRecord
  acts_as_tenant :company

  enum :gender, { male: 0, female: 1, diverse: 2 }

  belongs_to :job_family, optional: true
  belongs_to :job_level, optional: true
  has_many :salary_histories, dependent: :destroy
  has_many :job_histories, dependent: :destroy

  validates :employee_code, presence: true, uniqueness: { scope: :company_id }
  validates :gender, presence: true
  validates :position, presence: true
  validates :base_salary, presence: true, numericality: { greater_than_or_equal_to: 0 }
  validates :total_compensation, presence: true, numericality: { greater_than_or_equal_to: 0 }

  before_validation :compute_total_compensation

  scope :active, -> { where(is_active: true) }

  private

  def compute_total_compensation
    self.total_compensation = (base_salary || 0) + (allowances || 0) + (bonuses || 0) + (overtime_pay || 0)
  end
end

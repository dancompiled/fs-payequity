class SalaryHistory < ApplicationRecord
  belongs_to :employee

  validates :effective_date, presence: true
  validates :base_salary, presence: true, numericality: { greater_than_or_equal_to: 0 }
  validates :total_compensation, presence: true, numericality: { greater_than_or_equal_to: 0 }
end

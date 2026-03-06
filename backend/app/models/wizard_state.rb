class WizardState < ApplicationRecord
  acts_as_tenant :company

  validates :company_id, uniqueness: true
  validates :current_step, presence: true, inclusion: { in: 0..5 }
end

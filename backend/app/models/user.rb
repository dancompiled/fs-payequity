class User < ApplicationRecord
  acts_as_tenant :company
  has_secure_password

  enum :role, { admin: 0, hr_manager: 1, analyst: 2, auditor: 3 }

  has_many :audit_events, dependent: :nullify

  validates :email, presence: true, uniqueness: true, format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :first_name, presence: true
  validates :last_name, presence: true
  validates :role, presence: true

  def full_name
    "#{first_name} #{last_name}"
  end
end

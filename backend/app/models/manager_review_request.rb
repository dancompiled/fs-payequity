class ManagerReviewRequest < ApplicationRecord
  belongs_to :profile, class_name: "RequirementsProfile"

  enum :status, { pending: 0, completed: 1, expired: 2 }

  validates :manager_email, presence: true, format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :sent_at, presence: true
end

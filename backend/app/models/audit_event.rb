class AuditEvent < ApplicationRecord
  acts_as_tenant :company

  belongs_to :user, optional: true

  enum :event_type, { upload: 0, edit: 1, delete_action: 2, generate: 3, login: 4, logout: 5, export: 6 }

  validates :event_type, presence: true
  validates :action, presence: true
end

class AuditDocument < ApplicationRecord
  acts_as_tenant :company

  belongs_to :uploaded_by, class_name: "User"

  validates :filename, presence: true
  validates :file_path, presence: true
  validates :file_size_bytes, presence: true
  validates :mime_type, presence: true
end

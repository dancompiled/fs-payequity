class CsvImport < ApplicationRecord
  acts_as_tenant :company

  belongs_to :uploaded_by, class_name: "User"

  enum :status, { pending: 0, processing: 1, completed: 2, failed: 3 }

  validates :filename, presence: true
  validates :total_rows, presence: true
  validates :valid_rows, presence: true
  validates :error_rows, presence: true
end

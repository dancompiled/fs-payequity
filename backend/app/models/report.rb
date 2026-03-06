class Report < ApplicationRecord
  acts_as_tenant :company

  belongs_to :generated_by, class_name: "User"

  enum :format, { pdf: 0, csv: 1 }
  enum :status, { draft: 0, generating: 1, completed: 2, failed: 3 }

  validates :title, presence: true
  validates :report_period, presence: true
  validates :format, presence: true
end

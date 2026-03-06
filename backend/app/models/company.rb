class Company < ApplicationRecord
  has_many :users, dependent: :destroy
  has_many :employees, dependent: :destroy
  has_many :job_families, dependent: :destroy
  has_many :criteria_dimensions, dependent: :destroy
  has_many :requirements_profiles, dependent: :destroy
  has_many :comparison_groups, dependent: :destroy
  has_many :reports, dependent: :destroy
  has_many :audit_events, dependent: :destroy
  has_many :audit_documents, dependent: :destroy
  has_one :wizard_state, dependent: :destroy
  has_many :csv_imports, dependent: :destroy

  validates :name, presence: true, uniqueness: true
  validates :slug, presence: true, uniqueness: true
  validates :country, presence: true

  before_validation :generate_slug

  private

  def generate_slug
    self.slug = name.parameterize if name.present?
  end
end

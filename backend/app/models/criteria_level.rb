class CriteriaLevel < ApplicationRecord
  belongs_to :dimension, class_name: "CriteriaDimension"

  validates :level, presence: true, inclusion: { in: 1..5 }, uniqueness: { scope: :dimension_id }
  validates :title, presence: true
end

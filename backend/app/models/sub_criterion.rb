class SubCriterion < ApplicationRecord
  self.table_name = "sub_criteria"
  belongs_to :dimension, class_name: "CriteriaDimension"
  has_many :profile_evaluations, dependent: :destroy

  enum :scope, { all: 0, family: 1, level: 2, position: 3 }, prefix: :scope

  validates :name, presence: true, uniqueness: { scope: :dimension_id }
end

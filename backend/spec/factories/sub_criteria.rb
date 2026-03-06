FactoryBot.define do
  factory :sub_criterion do
    association :dimension, factory: :criteria_dimension
    sequence(:name) { |n| "Sub Criterion #{n}" }
    description { "Test sub criterion" }
  end
end

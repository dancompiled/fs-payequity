FactoryBot.define do
  factory :profile_evaluation do
    association :profile, factory: :requirements_profile
    sub_criterion
    value { 3 }
  end
end

FactoryBot.define do
  factory :job_level do
    job_family
    sequence(:name) { |n| "Level #{n}" }
  end
end

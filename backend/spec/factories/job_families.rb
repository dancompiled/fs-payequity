FactoryBot.define do
  factory :job_family do
    company
    sequence(:name) { |n| "Job Family #{n}" }
  end
end

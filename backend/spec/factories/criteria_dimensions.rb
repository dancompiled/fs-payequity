FactoryBot.define do
  factory :criteria_dimension do
    company
    key { :skills }
    name { "Kompetenzen" }
    description { "Test description" }
  end
end

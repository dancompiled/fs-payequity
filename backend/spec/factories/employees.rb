FactoryBot.define do
  factory :employee do
    company
    sequence(:employee_code) { |n| "E#{n.to_s.rjust(3, '0')}" }
    gender { :male }
    position { "Developer" }
    base_salary { 60000 }
    allowances { 0 }
    bonuses { 0 }
    overtime_pay { 0 }
  end
end

class EmployeeBlueprint < Blueprinter::Base
  identifier :id

  fields :employee_code, :gender, :position, :organization_unit, :manager,
         :base_salary, :allowances, :bonuses, :overtime_pay, :total_compensation,
         :department, :country, :hire_date, :is_active

  field :job_family do |emp|
    emp.job_family&.name
  end

  field :job_level do |emp|
    emp.job_level&.name
  end

  field :job_family_id do |emp|
    emp.job_family_id
  end

  field :job_level_id do |emp|
    emp.job_level_id
  end

  view :with_history do
    association :salary_histories, blueprint: SalaryHistoryBlueprint
    association :job_histories, blueprint: JobHistoryBlueprint
  end
end

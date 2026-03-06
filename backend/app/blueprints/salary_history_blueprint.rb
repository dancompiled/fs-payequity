class SalaryHistoryBlueprint < Blueprinter::Base
  identifier :id
  fields :effective_date, :base_salary, :allowances, :bonuses, :overtime_pay,
         :total_compensation, :change_reason
end

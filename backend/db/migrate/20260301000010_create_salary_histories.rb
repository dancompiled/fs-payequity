class CreateSalaryHistories < ActiveRecord::Migration[8.0]
  def change
    create_table :salary_histories, id: :uuid do |t|
      t.references :employee, null: false, foreign_key: true, type: :uuid
      t.date :effective_date, null: false
      t.decimal :base_salary, precision: 12, scale: 2, null: false
      t.decimal :allowances, precision: 12, scale: 2, default: 0
      t.decimal :bonuses, precision: 12, scale: 2, default: 0
      t.decimal :overtime_pay, precision: 12, scale: 2, default: 0
      t.decimal :total_compensation, precision: 12, scale: 2, null: false
      t.string :change_reason

      t.datetime :created_at, null: false
    end

    add_index :salary_histories, [:employee_id, :effective_date]
  end
end

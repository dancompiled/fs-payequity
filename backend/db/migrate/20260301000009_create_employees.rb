class CreateEmployees < ActiveRecord::Migration[8.0]
  def change
    create_table :employees, id: :uuid do |t|
      t.references :company, null: false, foreign_key: true, type: :uuid
      t.string :employee_code, null: false, limit: 50
      t.integer :gender, null: false
      t.string :position, null: false
      t.references :job_family, foreign_key: true, type: :uuid
      t.references :job_level, foreign_key: true, type: :uuid
      t.string :organization_unit
      t.string :manager
      t.decimal :base_salary, precision: 12, scale: 2, null: false
      t.decimal :allowances, precision: 12, scale: 2, default: 0
      t.decimal :bonuses, precision: 12, scale: 2, default: 0
      t.decimal :overtime_pay, precision: 12, scale: 2, default: 0
      t.decimal :total_compensation, precision: 12, scale: 2, null: false
      t.string :department
      t.string :country, limit: 2
      t.date :hire_date
      t.boolean :is_active, default: true

      t.timestamps
    end

    add_index :employees, [:company_id, :employee_code], unique: true
    add_index :employees, [:company_id, :job_family_id, :job_level_id]
    add_index :employees, [:company_id, :gender]
  end
end

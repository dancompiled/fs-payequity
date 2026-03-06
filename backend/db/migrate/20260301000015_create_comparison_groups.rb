class CreateComparisonGroups < ActiveRecord::Migration[8.0]
  def change
    create_table :comparison_groups, id: :uuid do |t|
      t.references :company, null: false, foreign_key: true, type: :uuid
      t.references :job_family, null: false, foreign_key: true, type: :uuid
      t.references :job_level, null: false, foreign_key: true, type: :uuid
      t.string :report_period, null: false, limit: 20
      t.integer :male_count, null: false, default: 0
      t.integer :female_count, null: false, default: 0
      t.integer :diverse_count, null: false, default: 0
      t.decimal :mean_gpg, precision: 6, scale: 2, null: false
      t.decimal :median_gpg, precision: 6, scale: 2
      t.decimal :male_avg_salary, precision: 12, scale: 2
      t.decimal :female_avg_salary, precision: 12, scale: 2
      t.integer :status, null: false
      t.datetime :computed_at, null: false

      t.datetime :created_at, null: false
    end

    add_index :comparison_groups, [:company_id, :report_period, :job_family_id, :job_level_id], unique: true, name: "idx_comparison_groups_unique"
  end
end

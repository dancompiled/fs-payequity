class CreateJobHistories < ActiveRecord::Migration[8.0]
  def change
    create_table :job_histories, id: :uuid do |t|
      t.references :employee, null: false, foreign_key: true, type: :uuid
      t.references :job_family, foreign_key: true, type: :uuid
      t.references :job_level, foreign_key: true, type: :uuid
      t.string :position, null: false
      t.string :organization_unit
      t.date :start_date, null: false
      t.date :end_date

      t.datetime :created_at, null: false
    end
  end
end

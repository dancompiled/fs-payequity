class CreateJobLevels < ActiveRecord::Migration[8.0]
  def change
    create_table :job_levels, id: :uuid do |t|
      t.references :job_family, null: false, foreign_key: true, type: :uuid
      t.string :name, null: false
      t.text :description
      t.decimal :salary_band_min, precision: 12, scale: 2
      t.decimal :salary_band_max, precision: 12, scale: 2
      t.integer :sort_order, default: 0

      t.timestamps
    end

    add_index :job_levels, [:job_family_id, :name], unique: true
  end
end

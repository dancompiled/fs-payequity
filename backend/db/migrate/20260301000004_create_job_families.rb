class CreateJobFamilies < ActiveRecord::Migration[8.0]
  def change
    create_table :job_families, id: :uuid do |t|
      t.references :company, null: false, foreign_key: true, type: :uuid
      t.string :name, null: false
      t.text :description
      t.integer :sort_order, default: 0

      t.timestamps
    end

    add_index :job_families, [:company_id, :name], unique: true
  end
end

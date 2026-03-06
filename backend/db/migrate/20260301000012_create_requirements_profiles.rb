class CreateRequirementsProfiles < ActiveRecord::Migration[8.0]
  def change
    create_table :requirements_profiles, id: :uuid do |t|
      t.references :company, null: false, foreign_key: true, type: :uuid
      t.references :job_family, null: false, foreign_key: true, type: :uuid
      t.references :job_level, null: false, foreign_key: true, type: :uuid
      t.text :description
      t.decimal :total_score, precision: 4, scale: 2
      t.boolean :pending_manager_review, default: false
      t.references :updated_by, foreign_key: { to_table: :users }, type: :uuid

      t.timestamps
    end

    add_index :requirements_profiles, [:company_id, :job_family_id, :job_level_id], unique: true, name: "idx_profiles_on_company_family_level"
  end
end

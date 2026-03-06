class CreateProfileEvaluations < ActiveRecord::Migration[8.0]
  def change
    create_table :profile_evaluations, id: :uuid do |t|
      t.references :profile, null: false, foreign_key: { to_table: :requirements_profiles }, type: :uuid
      t.references :sub_criterion, null: false, foreign_key: { to_table: :sub_criteria }, type: :uuid
      t.integer :value, null: false
      t.references :evaluated_by, foreign_key: { to_table: :users }, type: :uuid
      t.datetime :evaluated_at

      t.timestamps
    end

    add_index :profile_evaluations, [:profile_id, :sub_criterion_id], unique: true, name: "idx_evaluations_on_profile_sub_criterion"
  end
end

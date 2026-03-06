class CreateWizardStates < ActiveRecord::Migration[8.0]
  def change
    create_table :wizard_states, id: :uuid do |t|
      t.references :company, null: false, foreign_key: true, type: :uuid, index: false
      t.integer :current_step, null: false, default: 0
      t.boolean :is_completed, default: false
      t.json :step_data
      t.datetime :completed_at

      t.timestamps
    end

    add_index :wizard_states, :company_id, unique: true
  end
end

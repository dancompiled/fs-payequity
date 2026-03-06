class CreateAuditEvents < ActiveRecord::Migration[8.0]
  def change
    create_table :audit_events, id: :uuid do |t|
      t.references :company, null: false, foreign_key: true, type: :uuid
      t.references :user, foreign_key: true, type: :uuid
      t.integer :event_type, null: false
      t.string :action, null: false
      t.string :target
      t.string :target_entity_type, limit: 50
      t.string :target_entity_id
      t.json :metadata
      t.string :ip_address, limit: 45

      t.datetime :created_at, null: false
    end

    add_index :audit_events, [:company_id, :created_at]
    add_index :audit_events, [:company_id, :event_type]
    add_index :audit_events, [:company_id, :user_id]
  end
end

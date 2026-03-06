class CreateAuditDocuments < ActiveRecord::Migration[8.0]
  def change
    create_table :audit_documents, id: :uuid do |t|
      t.references :company, null: false, foreign_key: true, type: :uuid
      t.references :uploaded_by, null: false, foreign_key: { to_table: :users }, type: :uuid
      t.string :filename, null: false
      t.string :file_path, null: false, limit: 500
      t.integer :file_size_bytes, null: false
      t.string :mime_type, null: false, limit: 100
      t.text :description

      t.datetime :created_at, null: false
    end
  end
end

class CreateCsvImports < ActiveRecord::Migration[8.0]
  def change
    create_table :csv_imports, id: :uuid do |t|
      t.references :company, null: false, foreign_key: true, type: :uuid
      t.references :uploaded_by, null: false, foreign_key: { to_table: :users }, type: :uuid
      t.string :filename, null: false
      t.integer :total_rows, null: false
      t.integer :valid_rows, null: false
      t.integer :error_rows, null: false
      t.integer :status, null: false, default: 0
      t.json :validation_results

      t.datetime :created_at, null: false
      t.datetime :completed_at
    end
  end
end

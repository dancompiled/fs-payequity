class CreateReports < ActiveRecord::Migration[8.0]
  def change
    create_table :reports, id: :uuid do |t|
      t.references :company, null: false, foreign_key: true, type: :uuid
      t.string :title, null: false
      t.string :report_period, null: false, limit: 20
      t.integer :format, null: false
      t.json :sections, null: false, default: []
      t.json :job_family_scope
      t.integer :status, null: false, default: 0
      t.string :file_path, limit: 500
      t.integer :file_size_bytes
      t.references :generated_by, null: false, foreign_key: { to_table: :users }, type: :uuid
      t.datetime :generated_at

      t.timestamps
    end
  end
end

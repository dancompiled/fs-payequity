class CreateCompanies < ActiveRecord::Migration[8.0]
  def change
    create_table :companies, id: :uuid do |t|
      t.string :name, null: false
      t.string :slug, null: false
      t.string :industry
      t.string :country, null: false, default: "DE", limit: 2
      t.integer :employee_threshold, default: 250
      t.boolean :is_active, default: true

      t.timestamps
    end

    add_index :companies, :name, unique: true
    add_index :companies, :slug, unique: true
  end
end

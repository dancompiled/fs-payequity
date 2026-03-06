class CreateCriteriaDimensions < ActiveRecord::Migration[8.0]
  def change
    create_table :criteria_dimensions, id: :uuid do |t|
      t.references :company, null: false, foreign_key: true, type: :uuid
      t.integer :key, null: false
      t.string :name, null: false
      t.text :description
      t.integer :sort_order, default: 0

      t.timestamps
    end

    add_index :criteria_dimensions, [:company_id, :key], unique: true
  end
end

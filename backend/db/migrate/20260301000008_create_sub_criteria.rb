class CreateSubCriteria < ActiveRecord::Migration[8.0]
  def change
    create_table :sub_criteria, id: :uuid do |t|
      t.references :dimension, null: false, foreign_key: { to_table: :criteria_dimensions }, type: :uuid
      t.string :name, null: false
      t.text :description
      t.boolean :is_legal, default: false
      t.boolean :is_editable, default: true
      t.integer :scope, default: 0
      t.integer :sort_order, default: 0

      t.timestamps
    end

    add_index :sub_criteria, [:dimension_id, :name], unique: true
  end
end

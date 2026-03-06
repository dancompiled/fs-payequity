class CreateCriteriaLevels < ActiveRecord::Migration[8.0]
  def change
    create_table :criteria_levels, id: :uuid do |t|
      t.references :dimension, null: false, foreign_key: { to_table: :criteria_dimensions }, type: :uuid
      t.integer :level, null: false
      t.string :title, null: false
      t.text :description

      t.timestamps
    end

    add_index :criteria_levels, [:dimension_id, :level], unique: true
  end
end

class CreateManagerReviewRequests < ActiveRecord::Migration[8.0]
  def change
    create_table :manager_review_requests, id: :uuid do |t|
      t.references :profile, null: false, foreign_key: { to_table: :requirements_profiles }, type: :uuid
      t.string :manager_email, null: false
      t.datetime :sent_at, null: false
      t.integer :status, null: false, default: 0
      t.datetime :completed_at
      t.text :notes

      t.datetime :created_at, null: false
    end
  end
end

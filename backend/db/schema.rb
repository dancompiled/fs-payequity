# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_03_01_000020) do
# Could not dump table "audit_documents" because of following StandardError
#   Unknown type 'uuid' for column 'company_id'


# Could not dump table "audit_events" because of following StandardError
#   Unknown type 'uuid' for column 'company_id'


# Could not dump table "companies" because of following StandardError
#   Unknown type 'uuid' for column 'id'


# Could not dump table "comparison_groups" because of following StandardError
#   Unknown type 'uuid' for column 'company_id'


# Could not dump table "criteria_dimensions" because of following StandardError
#   Unknown type 'uuid' for column 'company_id'


# Could not dump table "criteria_levels" because of following StandardError
#   Unknown type 'uuid' for column 'dimension_id'


# Could not dump table "csv_imports" because of following StandardError
#   Unknown type 'uuid' for column 'company_id'


# Could not dump table "employees" because of following StandardError
#   Unknown type 'uuid' for column 'company_id'


# Could not dump table "job_families" because of following StandardError
#   Unknown type 'uuid' for column 'company_id'


# Could not dump table "job_histories" because of following StandardError
#   Unknown type 'uuid' for column 'employee_id'


# Could not dump table "job_levels" because of following StandardError
#   Unknown type 'uuid' for column 'id'


# Could not dump table "manager_review_requests" because of following StandardError
#   Unknown type 'uuid' for column 'id'


# Could not dump table "profile_evaluations" because of following StandardError
#   Unknown type 'uuid' for column 'evaluated_by_id'


# Could not dump table "reports" because of following StandardError
#   Unknown type 'uuid' for column 'company_id'


# Could not dump table "requirements_profiles" because of following StandardError
#   Unknown type 'uuid' for column 'company_id'


# Could not dump table "salary_histories" because of following StandardError
#   Unknown type 'uuid' for column 'employee_id'


# Could not dump table "sub_criteria" because of following StandardError
#   Unknown type 'uuid' for column 'dimension_id'


# Could not dump table "users" because of following StandardError
#   Unknown type 'uuid' for column 'company_id'


# Could not dump table "wizard_states" because of following StandardError
#   Unknown type 'uuid' for column 'company_id'


  add_foreign_key "audit_documents", "companies"
  add_foreign_key "audit_documents", "users", column: "uploaded_by_id"
  add_foreign_key "audit_events", "companies"
  add_foreign_key "audit_events", "users"
  add_foreign_key "comparison_groups", "companies"
  add_foreign_key "comparison_groups", "job_families"
  add_foreign_key "comparison_groups", "job_levels"
  add_foreign_key "criteria_dimensions", "companies"
  add_foreign_key "criteria_levels", "criteria_dimensions", column: "dimension_id"
  add_foreign_key "csv_imports", "companies"
  add_foreign_key "csv_imports", "users", column: "uploaded_by_id"
  add_foreign_key "employees", "companies"
  add_foreign_key "employees", "job_families"
  add_foreign_key "employees", "job_levels"
  add_foreign_key "job_families", "companies"
  add_foreign_key "job_histories", "employees"
  add_foreign_key "job_histories", "job_families"
  add_foreign_key "job_histories", "job_levels"
  add_foreign_key "job_levels", "job_families"
  add_foreign_key "manager_review_requests", "requirements_profiles", column: "profile_id"
  add_foreign_key "profile_evaluations", "requirements_profiles", column: "profile_id"
  add_foreign_key "profile_evaluations", "sub_criteria", column: "sub_criterion_id"
  add_foreign_key "profile_evaluations", "users", column: "evaluated_by_id"
  add_foreign_key "reports", "companies"
  add_foreign_key "reports", "users", column: "generated_by_id"
  add_foreign_key "requirements_profiles", "companies"
  add_foreign_key "requirements_profiles", "job_families"
  add_foreign_key "requirements_profiles", "job_levels"
  add_foreign_key "requirements_profiles", "users", column: "updated_by_id"
  add_foreign_key "salary_histories", "employees"
  add_foreign_key "sub_criteria", "criteria_dimensions", column: "dimension_id"
  add_foreign_key "users", "companies"
  add_foreign_key "wizard_states", "companies"
end

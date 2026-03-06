class CsvImportBlueprint < Blueprinter::Base
  identifier :id
  fields :filename, :total_rows, :valid_rows, :error_rows, :status,
         :validation_results, :created_at, :completed_at

  field :uploaded_by do |ci|
    ci.uploaded_by&.full_name
  end
end

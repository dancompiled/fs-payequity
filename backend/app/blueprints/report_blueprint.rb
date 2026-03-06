class ReportBlueprint < Blueprinter::Base
  identifier :id
  fields :title, :report_period, :format, :sections, :job_family_scope,
         :status, :file_path, :file_size_bytes, :generated_at, :created_at

  field :generated_by do |r|
    r.generated_by&.full_name
  end
end

class AuditDocumentBlueprint < Blueprinter::Base
  identifier :id
  fields :filename, :file_path, :file_size_bytes, :mime_type, :description, :created_at

  field :uploaded_by do |ad|
    ad.uploaded_by&.full_name
  end
end

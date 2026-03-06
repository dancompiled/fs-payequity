class AuditEventBlueprint < Blueprinter::Base
  identifier :id
  fields :event_type, :action, :target, :target_entity_type,
         :target_entity_id, :metadata, :ip_address, :created_at

  field :user do |ae|
    ae.user&.full_name
  end
end

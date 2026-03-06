module Auditable
  extend ActiveSupport::Concern

  private

  def log_audit(event_type:, action:, target: nil, target_entity: nil, metadata: nil)
    AuditEvent.create!(
      user: current_user,
      event_type: event_type,
      action: action,
      target: target,
      target_entity_type: target_entity&.class&.name,
      target_entity_id: target_entity&.id,
      metadata: metadata,
      ip_address: request.remote_ip
    )
  end
end

class ManagerReviewRequestBlueprint < Blueprinter::Base
  identifier :id
  fields :manager_email, :sent_at, :status, :completed_at, :notes, :profile_id
end

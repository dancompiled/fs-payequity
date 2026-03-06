module Api
  module V1
    class AuditEventsController < ApplicationController
      def index
        events = AuditEvent.includes(:user).order(created_at: :desc)

        events = events.where(event_type: params[:event_type]) if params[:event_type].present?
        events = events.where(user_id: params[:user_id]) if params[:user_id].present?

        if params[:search].present?
          search = "%#{params[:search]}%"
          events = events.where("action LIKE :s OR target LIKE :s", s: search)
        end

        events = events.limit(params.fetch(:limit, 100).to_i)

        render json: AuditEventBlueprint.render(events)
      end
    end
  end
end

module Api
  module V1
    class ManagerReviewRequestsController < ApplicationController
      def index
        requests = ManagerReviewRequest.where(profile_id: params[:requirements_profile_id])
        render json: ManagerReviewRequestBlueprint.render(requests)
      end

      def show
        request_ = ManagerReviewRequest.find(params[:id])
        render json: ManagerReviewRequestBlueprint.render(request_)
      end

      def create
        request_ = ManagerReviewRequest.new(review_request_params)
        request_.profile_id = params[:requirements_profile_id]
        request_.sent_at = Time.current

        if request_.save
          request_.profile.update!(pending_manager_review: true)
          render json: ManagerReviewRequestBlueprint.render(request_), status: :created
        else
          render json: { errors: request_.errors.full_messages }, status: :unprocessable_entity
        end
      end

      private

      def review_request_params
        params.require(:manager_review_request).permit(:manager_email, :notes)
      end
    end
  end
end

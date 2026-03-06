module Api
  module V1
    class RequirementsProfilesController < ApplicationController
      before_action :set_profile, only: [:show, :update, :destroy]

      def index
        profiles = RequirementsProfile.includes(:job_family, :job_level, :updated_by)
        render json: RequirementsProfileBlueprint.render(profiles)
      end

      def show
        render json: RequirementsProfileBlueprint.render(@profile, view: :with_evaluations)
      end

      def create
        profile = RequirementsProfile.new(profile_params)
        profile.updated_by = current_user
        if profile.save
          render json: RequirementsProfileBlueprint.render(profile), status: :created
        else
          render json: { errors: profile.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def update
        @profile.updated_by = current_user
        if @profile.update(profile_params)
          render json: RequirementsProfileBlueprint.render(@profile, view: :with_evaluations)
        else
          render json: { errors: @profile.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def destroy
        @profile.destroy!
        head :no_content
      end

      private

      def set_profile
        @profile = RequirementsProfile.find(params[:id])
      end

      def profile_params
        params.require(:requirements_profile).permit(:job_family_id, :job_level_id, :description)
      end
    end
  end
end

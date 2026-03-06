module Api
  module V1
    class JobFamiliesController < ApplicationController
      before_action :set_job_family, only: [:show, :update, :destroy]

      def index
        families = JobFamily.includes(:job_levels).order(:sort_order, :name)
        render json: JobFamilyBlueprint.render(families, view: :with_levels)
      end

      def show
        render json: JobFamilyBlueprint.render(@job_family, view: :with_levels)
      end

      def create
        family = JobFamily.new(job_family_params)
        if family.save
          render json: JobFamilyBlueprint.render(family, view: :with_levels), status: :created
        else
          render json: { errors: family.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def update
        if @job_family.update(job_family_params)
          render json: JobFamilyBlueprint.render(@job_family, view: :with_levels)
        else
          render json: { errors: @job_family.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def destroy
        @job_family.destroy!
        head :no_content
      end

      private

      def set_job_family
        @job_family = JobFamily.find(params[:id])
      end

      def job_family_params
        params.require(:job_family).permit(:name, :description, :sort_order)
      end
    end
  end
end

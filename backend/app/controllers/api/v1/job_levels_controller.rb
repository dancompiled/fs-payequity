module Api
  module V1
    class JobLevelsController < ApplicationController
      before_action :set_job_level, only: [:show, :update, :destroy]

      def index
        levels = JobLevel.where(job_family_id: params[:job_family_id]).order(:sort_order)
        render json: JobLevelBlueprint.render(levels)
      end

      def show
        render json: JobLevelBlueprint.render(@job_level)
      end

      def create
        level = JobLevel.new(job_level_params)
        level.job_family_id = params[:job_family_id]
        if level.save
          render json: JobLevelBlueprint.render(level), status: :created
        else
          render json: { errors: level.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def update
        if @job_level.update(job_level_params)
          render json: JobLevelBlueprint.render(@job_level)
        else
          render json: { errors: @job_level.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def destroy
        @job_level.destroy!
        head :no_content
      end

      private

      def set_job_level
        @job_level = JobLevel.find(params[:id])
      end

      def job_level_params
        params.require(:job_level).permit(:name, :description, :salary_band_min, :salary_band_max, :sort_order)
      end
    end
  end
end

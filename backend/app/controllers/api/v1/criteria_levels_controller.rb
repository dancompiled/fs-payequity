module Api
  module V1
    class CriteriaLevelsController < ApplicationController
      before_action :set_criteria_level, only: [:show, :update, :destroy]

      def index
        levels = CriteriaLevel.where(dimension_id: params[:criteria_dimension_id]).order(:level)
        render json: CriteriaLevelBlueprint.render(levels)
      end

      def show
        render json: CriteriaLevelBlueprint.render(@criteria_level)
      end

      def create
        level = CriteriaLevel.new(criteria_level_params)
        level.dimension_id = params[:criteria_dimension_id]
        if level.save
          render json: CriteriaLevelBlueprint.render(level), status: :created
        else
          render json: { errors: level.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def update
        if @criteria_level.update(criteria_level_params)
          render json: CriteriaLevelBlueprint.render(@criteria_level)
        else
          render json: { errors: @criteria_level.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def destroy
        @criteria_level.destroy!
        head :no_content
      end

      private

      def set_criteria_level
        @criteria_level = CriteriaLevel.find(params[:id])
      end

      def criteria_level_params
        params.require(:criteria_level).permit(:level, :title, :description)
      end
    end
  end
end

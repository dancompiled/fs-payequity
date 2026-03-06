module Api
  module V1
    class CriteriaDimensionsController < ApplicationController
      def index
        dimensions = CriteriaDimension.includes(:sub_criteria, :criteria_levels).order(:sort_order)
        render json: CriteriaDimensionBlueprint.render(dimensions)
      end

      def show
        dimension = CriteriaDimension.includes(:sub_criteria, :criteria_levels).find(params[:id])
        render json: CriteriaDimensionBlueprint.render(dimension)
      end

      def update
        dimension = CriteriaDimension.find(params[:id])
        if dimension.update(dimension_params)
          render json: CriteriaDimensionBlueprint.render(dimension)
        else
          render json: { errors: dimension.errors.full_messages }, status: :unprocessable_entity
        end
      end

      private

      def dimension_params
        params.require(:criteria_dimension).permit(:name, :description, :sort_order)
      end
    end
  end
end

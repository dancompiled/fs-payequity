module Api
  module V1
    class SubCriteriaController < ApplicationController
      before_action :set_sub_criterion, only: [:show, :update, :destroy]

      def index
        sub_criteria = SubCriterion.where(dimension_id: params[:criteria_dimension_id]).order(:sort_order)
        render json: SubCriterionBlueprint.render(sub_criteria)
      end

      def show
        render json: SubCriterionBlueprint.render(@sub_criterion)
      end

      def create
        sc = SubCriterion.new(sub_criterion_params)
        sc.dimension_id = params[:criteria_dimension_id]
        if sc.save
          render json: SubCriterionBlueprint.render(sc), status: :created
        else
          render json: { errors: sc.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def update
        if @sub_criterion.update(sub_criterion_params)
          render json: SubCriterionBlueprint.render(@sub_criterion)
        else
          render json: { errors: @sub_criterion.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def destroy
        @sub_criterion.destroy!
        head :no_content
      end

      private

      def set_sub_criterion
        @sub_criterion = SubCriterion.find(params[:id])
      end

      def sub_criterion_params
        params.require(:sub_criterion).permit(:name, :description, :is_legal, :is_editable, :scope, :sort_order)
      end
    end
  end
end

module Api
  module V1
    class ComparisonGroupsController < ApplicationController
      def index
        groups = ComparisonGroup.includes(:job_family, :job_level).order(computed_at: :desc)
        groups = groups.where(report_period: params[:report_period]) if params[:report_period].present?
        render json: ComparisonGroupBlueprint.render(groups)
      end

      def show
        group = ComparisonGroup.find(params[:id])
        render json: ComparisonGroupBlueprint.render(group)
      end

      def compute
        period = params[:report_period] || Date.current.year.to_s
        groups = GpgCalculatorService.new(period).call
        render json: ComparisonGroupBlueprint.render(groups)
      end
    end
  end
end

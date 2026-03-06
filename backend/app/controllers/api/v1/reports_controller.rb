module Api
  module V1
    class ReportsController < ApplicationController
      before_action :set_report, only: [:show, :update, :destroy]

      def index
        reports = Report.includes(:generated_by).order(created_at: :desc)
        render json: ReportBlueprint.render(reports)
      end

      def show
        render json: ReportBlueprint.render(@report)
      end

      def create
        report = Report.new(report_params)
        report.generated_by = current_user
        if report.save
          render json: ReportBlueprint.render(report), status: :created
        else
          render json: { errors: report.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def update
        if @report.update(report_params)
          render json: ReportBlueprint.render(@report)
        else
          render json: { errors: @report.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def destroy
        @report.destroy!
        head :no_content
      end

      private

      def set_report
        @report = Report.find(params[:id])
      end

      def report_params
        params.require(:report).permit(:title, :report_period, :format, :status, sections: [], job_family_scope: [])
      end
    end
  end
end

module Api
  module V1
    class CsvImportsController < ApplicationController
      def index
        imports = CsvImport.includes(:uploaded_by).order(created_at: :desc)
        render json: CsvImportBlueprint.render(imports)
      end

      def show
        import = CsvImport.find(params[:id])
        render json: CsvImportBlueprint.render(import)
      end

      def create
        unless params[:file].present?
          return render json: { error: I18n.t('errors.no_file_provided') }, status: :unprocessable_entity
        end

        result = CsvImporterService.new(params[:file], current_user).call
        render json: CsvImportBlueprint.render(result[:import]), status: result[:status]
      end
    end
  end
end

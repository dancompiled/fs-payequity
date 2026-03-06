module Api
  module V1
    class AuditDocumentsController < ApplicationController
      before_action :set_document, only: [:show, :update, :destroy]

      def index
        documents = AuditDocument.includes(:uploaded_by).order(created_at: :desc)
        render json: AuditDocumentBlueprint.render(documents)
      end

      def show
        render json: AuditDocumentBlueprint.render(@document)
      end

      def create
        document = AuditDocument.new(document_params)
        document.uploaded_by = current_user
        if document.save
          render json: AuditDocumentBlueprint.render(document), status: :created
        else
          render json: { errors: document.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def update
        if @document.update(document_params)
          render json: AuditDocumentBlueprint.render(@document)
        else
          render json: { errors: @document.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def destroy
        @document.destroy!
        head :no_content
      end

      private

      def set_document
        @document = AuditDocument.find(params[:id])
      end

      def document_params
        params.require(:audit_document).permit(:filename, :file_path, :file_size_bytes, :mime_type, :description)
      end
    end
  end
end

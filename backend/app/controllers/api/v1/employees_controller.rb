module Api
  module V1
    class EmployeesController < ApplicationController
      before_action :set_employee, only: [:show, :update, :destroy]

      def index
        employees = Employee.active.includes(:job_family, :job_level)

        employees = employees.where(gender: params[:gender]) if params[:gender].present?
        employees = employees.where(job_family_id: params[:job_family_id]) if params[:job_family_id].present?
        employees = employees.where(job_level_id: params[:job_level_id]) if params[:job_level_id].present?

        if params[:search].present?
          search = "%#{params[:search]}%"
          employees = employees.where("position LIKE :s OR employee_code LIKE :s OR manager LIKE :s OR department LIKE :s", s: search)
        end

        render json: EmployeeBlueprint.render(employees)
      end

      def show
        render json: EmployeeBlueprint.render(@employee, view: :with_history)
      end

      def create
        employee = Employee.new(employee_params)
        if employee.save
          render json: EmployeeBlueprint.render(employee), status: :created
        else
          render json: { errors: employee.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def update
        if @employee.update(employee_params)
          render json: EmployeeBlueprint.render(@employee)
        else
          render json: { errors: @employee.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def destroy
        @employee.update!(is_active: false)
        head :no_content
      end

      def import_csv
        unless params[:file].present?
          return render json: { error: I18n.t('errors.no_file_provided') }, status: :unprocessable_entity
        end

        result = CsvImporterService.new(params[:file], current_user).call
        render json: CsvImportBlueprint.render(result[:import]), status: result[:status]
      end

      private

      def set_employee
        @employee = Employee.find(params[:id])
      end

      def employee_params
        params.require(:employee).permit(
          :employee_code, :gender, :position, :job_family_id, :job_level_id,
          :organization_unit, :manager, :base_salary, :allowances, :bonuses,
          :overtime_pay, :department, :country, :hire_date
        )
      end
    end
  end
end

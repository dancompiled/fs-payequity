module Api
  module V1
    class WizardStatesController < ApplicationController
      def show
        wizard = WizardState.find_or_create_by!(company: current_user.company) do |ws|
          ws.current_step = 0
        end
        render json: WizardStateBlueprint.render(wizard)
      end

      def update
        wizard = WizardState.find_or_create_by!(company: current_user.company) do |ws|
          ws.current_step = 0
        end

        if wizard.update(wizard_params)
          render json: WizardStateBlueprint.render(wizard)
        else
          render json: { errors: wizard.errors.full_messages }, status: :unprocessable_entity
        end
      end

      private

      def wizard_params
        params.require(:wizard_state).permit(:current_step, :is_completed, :completed_at, step_data: {})
      end
    end
  end
end

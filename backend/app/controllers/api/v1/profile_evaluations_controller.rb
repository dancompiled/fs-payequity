module Api
  module V1
    class ProfileEvaluationsController < ApplicationController
      def index
        evals = ProfileEvaluation.where(profile_id: params[:requirements_profile_id])
        render json: ProfileEvaluationBlueprint.render(evals)
      end

      def show
        eval_ = ProfileEvaluation.find(params[:id])
        render json: ProfileEvaluationBlueprint.render(eval_)
      end

      def create
        eval_ = ProfileEvaluation.new(evaluation_params)
        eval_.profile_id = params[:requirements_profile_id]
        eval_.evaluated_by = current_user
        eval_.evaluated_at = Time.current

        if eval_.save
          eval_.profile.compute_total_score!
          render json: ProfileEvaluationBlueprint.render(eval_), status: :created
        else
          render json: { errors: eval_.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def update
        eval_ = ProfileEvaluation.find(params[:id])
        eval_.evaluated_by = current_user
        eval_.evaluated_at = Time.current

        if eval_.update(evaluation_params)
          eval_.profile.compute_total_score!
          render json: ProfileEvaluationBlueprint.render(eval_)
        else
          render json: { errors: eval_.errors.full_messages }, status: :unprocessable_entity
        end
      end

      def destroy
        eval_ = ProfileEvaluation.find(params[:id])
        profile = eval_.profile
        eval_.destroy!
        profile.compute_total_score!
        head :no_content
      end

      private

      def evaluation_params
        params.require(:profile_evaluation).permit(:sub_criterion_id, :value)
      end
    end
  end
end

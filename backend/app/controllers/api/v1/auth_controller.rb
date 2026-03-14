module Api
  module V1
    class AuthController < ApplicationController
      skip_before_action :authenticate_user!, only: [:login]
      skip_before_action :set_current_tenant, only: [:login]

      def login
        user = User.find_by(email: params[:email])

        if user&.authenticate(params[:password])
          user.update!(last_login_at: Time.current)
          token = JwtService.encode(user)

          ActsAsTenant.with_tenant(user.company) do
            AuditEvent.create!(
              user: user,
              event_type: :login,
              action: "User logged in",
              target: user.email,
              ip_address: request.remote_ip
            )
          end

          render json: {
            token: token,
            user: UserBlueprint.render_as_hash(user)
          }
        else
          render json: { error: I18n.t('errors.invalid_credentials') }, status: :unauthorized
        end
      end

      def logout
        AuditEvent.create!(
          user: current_user,
          event_type: :logout,
          action: "User logged out",
          target: current_user.email,
          ip_address: request.remote_ip
        )

        render json: { message: I18n.t('errors.logged_out') }
      end

      def me
        render json: { user: UserBlueprint.render_as_hash(current_user) }
      end
    end
  end
end

class ApplicationController < ActionController::API
  before_action :set_locale
  before_action :authenticate_user!
  before_action :set_current_tenant

  private

  def set_locale
    I18n.locale = extract_locale || I18n.default_locale
  end

  def extract_locale
    parsed = request.headers['Accept-Language']&.scan(/^[a-z]{2}/)&.first
    parsed&.to_sym if I18n.available_locales.include?(parsed&.to_sym)
  end

  def authenticate_user!
    token = extract_token
    payload = JwtService.decode(token) if token
    @current_user = User.find_by(id: payload[:user_id]) if payload

    render json: { error: I18n.t('errors.unauthorized') }, status: :unauthorized unless @current_user
  end

  def set_current_tenant
    ActsAsTenant.current_tenant = @current_user&.company
  end

  def current_user
    @current_user
  end

  def extract_token
    request.headers["Authorization"]&.split(" ")&.last
  end
end

module AuthHelper
  def auth_headers(user)
    token = JwtService.encode(user)
    { "Authorization" => "Bearer #{token}" }
  end
end

RSpec.configure do |config|
  config.include AuthHelper, type: :request
end

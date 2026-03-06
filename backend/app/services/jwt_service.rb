class JwtService
  SECRET = Rails.application.secret_key_base
  ALGORITHM = "HS256"
  EXPIRY = 24.hours

  def self.encode(user)
    payload = {
      user_id: user.id,
      company_id: user.company_id,
      exp: EXPIRY.from_now.to_i
    }
    JWT.encode(payload, SECRET, ALGORITHM)
  end

  def self.decode(token)
    decoded = JWT.decode(token, SECRET, true, algorithm: ALGORITHM)
    decoded.first.symbolize_keys
  rescue JWT::DecodeError, JWT::ExpiredSignature
    nil
  end
end

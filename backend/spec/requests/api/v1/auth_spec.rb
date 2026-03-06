require 'rails_helper'

RSpec.describe "Api::V1::Auth", type: :request do
  let(:company) { create(:company) }
  let(:user) { create(:user, company: company, email: "test@example.com", password: "password123") }

  describe "POST /api/v1/auth/login" do
    it "returns a token on valid credentials" do
      post "/api/v1/auth/login", params: { email: user.email, password: "password123" }
      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json["token"]).to be_present
      expect(json["user"]["email"]).to eq("test@example.com")
    end

    it "returns 401 on invalid credentials" do
      post "/api/v1/auth/login", params: { email: user.email, password: "wrong" }
      expect(response).to have_http_status(:unauthorized)
    end
  end

  describe "GET /api/v1/auth/me" do
    it "returns current user" do
      get "/api/v1/auth/me", headers: auth_headers(user)
      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json["user"]["email"]).to eq(user.email)
    end

    it "returns 401 without token" do
      get "/api/v1/auth/me"
      expect(response).to have_http_status(:unauthorized)
    end
  end

  describe "DELETE /api/v1/auth/logout" do
    it "logs out and creates audit event" do
      ActsAsTenant.current_tenant = company
      expect {
        delete "/api/v1/auth/logout", headers: auth_headers(user)
      }.to change(AuditEvent, :count).by(1)
      expect(response).to have_http_status(:ok)
    end
  end
end

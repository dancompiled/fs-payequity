require 'rails_helper'

RSpec.describe "Api::V1::Employees", type: :request do
  let(:company) { create(:company) }
  let(:user) { create(:user, company: company) }
  let(:headers) { auth_headers(user) }

  before { ActsAsTenant.current_tenant = company }

  describe "GET /api/v1/employees" do
    it "returns employees for the current tenant" do
      create_list(:employee, 3, company: company)
      get "/api/v1/employees", headers: headers
      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json.length).to eq(3)
    end

    it "returns 401 without auth" do
      get "/api/v1/employees"
      expect(response).to have_http_status(:unauthorized)
    end
  end

  describe "POST /api/v1/employees" do
    it "creates an employee" do
      params = {
        employee: {
          employee_code: "E100",
          gender: "female",
          position: "Developer",
          base_salary: 55000
        }
      }
      post "/api/v1/employees", params: params, headers: headers, as: :json
      expect(response).to have_http_status(:created)
      json = JSON.parse(response.body)
      expect(json["employee_code"]).to eq("E100")
    end
  end

  describe "tenant isolation" do
    it "does not return employees from another company" do
      other_company = create(:company)
      ActsAsTenant.with_tenant(other_company) do
        create(:employee, company: other_company)
      end

      get "/api/v1/employees", headers: headers
      json = JSON.parse(response.body)
      expect(json.length).to eq(0)
    end
  end
end

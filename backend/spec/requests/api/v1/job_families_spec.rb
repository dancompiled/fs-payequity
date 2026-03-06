require 'rails_helper'

RSpec.describe "Api::V1::JobFamilies", type: :request do
  let(:company) { create(:company) }
  let(:user) { create(:user, company: company) }
  let(:headers) { auth_headers(user) }

  before { ActsAsTenant.current_tenant = company }

  describe "GET /api/v1/job_families" do
    it "returns job families with levels" do
      family = create(:job_family, company: company)
      create(:job_level, job_family: family, name: "Junior")

      get "/api/v1/job_families", headers: headers
      expect(response).to have_http_status(:ok)
      json = JSON.parse(response.body)
      expect(json.length).to eq(1)
      expect(json[0]["job_levels"].length).to eq(1)
    end
  end

  describe "POST /api/v1/job_families" do
    it "creates a job family" do
      post "/api/v1/job_families", params: { job_family: { name: "Engineering" } }, headers: headers, as: :json
      expect(response).to have_http_status(:created)
      json = JSON.parse(response.body)
      expect(json["name"]).to eq("Engineering")
    end
  end
end

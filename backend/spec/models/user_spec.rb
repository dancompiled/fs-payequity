require 'rails_helper'

RSpec.describe User, type: :model do
  let(:company) { create(:company) }

  before { ActsAsTenant.current_tenant = company }

  it { should belong_to(:company).without_validating_presence }
  it { should validate_presence_of(:email) }
  it { should validate_presence_of(:first_name) }
  it { should validate_presence_of(:last_name) }

  it "authenticates with correct password" do
    user = create(:user, company: company, password: "secret123")
    expect(user.authenticate("secret123")).to be_truthy
    expect(user.authenticate("wrong")).to be_falsey
  end

  it "returns full_name" do
    user = build(:user, first_name: "John", last_name: "Doe")
    expect(user.full_name).to eq("John Doe")
  end
end

require 'rails_helper'

RSpec.describe Company, type: :model do
  subject { build(:company) }

  it { should have_many(:users).dependent(:destroy) }
  it { should have_many(:employees).dependent(:destroy) }
  it { should have_many(:job_families).dependent(:destroy) }
  it { should validate_presence_of(:name) }
  it { should validate_uniqueness_of(:name) }
  it { should validate_presence_of(:country) }

  it "generates a slug from name" do
    company = create(:company, name: "Test Corp")
    expect(company.slug).to eq("test-corp")
  end
end

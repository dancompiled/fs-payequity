require 'rails_helper'

RSpec.describe GpgCalculatorService do
  let(:company) { create(:company) }

  before { ActsAsTenant.current_tenant = company }

  it "computes GPG for comparison groups" do
    family = create(:job_family, company: company)
    level = create(:job_level, job_family: family)

    # Create male employees earning more
    create(:employee, company: company, job_family: family, job_level: level, gender: :male, base_salary: 70000)
    create(:employee, company: company, job_family: family, job_level: level, gender: :male, base_salary: 80000)

    # Create female employees earning less
    create(:employee, company: company, job_family: family, job_level: level, gender: :female, base_salary: 60000)
    create(:employee, company: company, job_family: family, job_level: level, gender: :female, base_salary: 65000)

    groups = described_class.new("2026").call

    expect(groups.length).to eq(1)
    group = groups.first
    expect(group.male_count).to eq(2)
    expect(group.female_count).to eq(2)
    expect(group.male_avg_salary).to eq(75000)
    expect(group.female_avg_salary).to eq(62500)
    # GPG = (75000 - 62500) / 75000 * 100 = 16.67%
    expect(group.mean_gpg.to_f).to be_within(0.01).of(16.67)
    expect(group.status).to eq("red")
  end

  it "returns green for small gap" do
    family = create(:job_family, company: company)
    level = create(:job_level, job_family: family)

    create(:employee, company: company, job_family: family, job_level: level, gender: :male, base_salary: 50000)
    create(:employee, company: company, job_family: family, job_level: level, gender: :female, base_salary: 49500)

    groups = described_class.new("2026").call
    expect(groups.first.status).to eq("green")
  end

  it "handles single-gender groups" do
    family = create(:job_family, company: company)
    level = create(:job_level, job_family: family)
    create(:employee, company: company, job_family: family, job_level: level, gender: :male, base_salary: 50000)

    groups = described_class.new("2026").call
    expect(groups.first.mean_gpg.to_f).to eq(0.0)
  end
end

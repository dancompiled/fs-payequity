require 'rails_helper'

RSpec.describe RequirementsProfileScorer do
  let(:company) { create(:company) }

  before { ActsAsTenant.current_tenant = company }

  it "computes dimension averages and total score" do
    family = create(:job_family, company: company)
    level = create(:job_level, job_family: family)
    profile = create(:requirements_profile, company: company, job_family: family, job_level: level)

    dim1 = create(:criteria_dimension, company: company, key: :skills)
    dim2 = create(:criteria_dimension, company: company, key: :effort)

    sc1 = create(:sub_criterion, dimension: dim1, name: "SC1")
    sc2 = create(:sub_criterion, dimension: dim1, name: "SC2")
    sc3 = create(:sub_criterion, dimension: dim2, name: "SC3")

    create(:profile_evaluation, profile: profile, sub_criterion: sc1, value: 4)
    create(:profile_evaluation, profile: profile, sub_criterion: sc2, value: 2)
    create(:profile_evaluation, profile: profile, sub_criterion: sc3, value: 5)

    result = described_class.new(profile).call

    # Skills: (4+2)/2 = 3.0, Effort: 5/1 = 5.0
    # Total: (3.0 + 5.0) / 2 = 4.0
    expect(result[:dimensions].length).to eq(2)
    expect(result[:total_score]).to eq(4.0)
    expect(profile.reload.total_score.to_f).to eq(4.0)
  end
end

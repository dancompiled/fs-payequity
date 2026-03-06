require 'rails_helper'

RSpec.describe Employee, type: :model do
  let(:company) { create(:company) }

  before { ActsAsTenant.current_tenant = company }

  it { should validate_presence_of(:employee_code) }
  it { should validate_presence_of(:gender) }
  it { should validate_presence_of(:position) }
  it { should validate_presence_of(:base_salary) }

  it "computes total_compensation before validation" do
    emp = build(:employee, company: company, base_salary: 60000, allowances: 5000, bonuses: 10000, overtime_pay: 2000)
    emp.valid?
    expect(emp.total_compensation).to eq(77000)
  end

  it "scopes active employees" do
    create(:employee, company: company, is_active: true)
    create(:employee, company: company, is_active: false)
    expect(Employee.active.count).to eq(1)
  end
end

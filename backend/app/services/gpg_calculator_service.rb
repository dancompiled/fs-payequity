class GpgCalculatorService
  def initialize(report_period)
    @report_period = report_period
    @company = ActsAsTenant.current_tenant
  end

  def call
    # Delete old groups for this period
    ComparisonGroup.where(report_period: @report_period).destroy_all

    groups = []
    Employee.active.where.not(job_family_id: nil, job_level_id: nil)
      .group(:job_family_id, :job_level_id)
      .select(:job_family_id, :job_level_id)
      .each do |combo|
        employees = Employee.active.where(job_family_id: combo.job_family_id, job_level_id: combo.job_level_id)
        group = compute_group(combo.job_family_id, combo.job_level_id, employees)
        groups << group if group
      end

    groups
  end

  private

  def compute_group(job_family_id, job_level_id, employees)
    males = employees.where(gender: :male)
    females = employees.where(gender: :female)
    diverse = employees.where(gender: :diverse)

    male_salaries = males.pluck(:total_compensation).map(&:to_f)
    female_salaries = females.pluck(:total_compensation).map(&:to_f)

    male_avg = male_salaries.any? ? male_salaries.sum / male_salaries.size : 0
    female_avg = female_salaries.any? ? female_salaries.sum / female_salaries.size : 0

    mean_gpg = if male_avg > 0 && female_salaries.any?
      ((male_avg - female_avg) / male_avg * 100).round(2)
    else
      0.0
    end

    median_gpg = compute_median_gpg(male_salaries, female_salaries)

    status = if mean_gpg.abs < 3
      :green
    elsif mean_gpg.abs < 5
      :yellow
    else
      :red
    end

    ComparisonGroup.create!(
      job_family_id: job_family_id,
      job_level_id: job_level_id,
      report_period: @report_period,
      male_count: males.count,
      female_count: females.count,
      diverse_count: diverse.count,
      mean_gpg: mean_gpg,
      median_gpg: median_gpg,
      male_avg_salary: male_avg,
      female_avg_salary: female_avg,
      status: status,
      computed_at: Time.current
    )
  end

  def compute_median_gpg(male_salaries, female_salaries)
    male_median = median(male_salaries)
    female_median = median(female_salaries)

    return 0.0 if male_median == 0 || female_salaries.empty?

    ((male_median - female_median) / male_median * 100).round(2)
  end

  def median(arr)
    return 0 if arr.empty?
    sorted = arr.sort
    mid = sorted.size / 2
    sorted.size.odd? ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2.0
  end
end

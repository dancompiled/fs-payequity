class ComparisonGroupBlueprint < Blueprinter::Base
  identifier :id
  fields :report_period, :male_count, :female_count, :diverse_count,
         :mean_gpg, :median_gpg, :male_avg_salary, :female_avg_salary,
         :status, :computed_at

  field :job_family do |cg|
    cg.job_family&.name
  end

  field :job_level do |cg|
    cg.job_level&.name
  end
end

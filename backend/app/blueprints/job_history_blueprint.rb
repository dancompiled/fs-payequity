class JobHistoryBlueprint < Blueprinter::Base
  identifier :id
  fields :position, :organization_unit, :start_date, :end_date

  field :job_family do |jh|
    jh.job_family&.name
  end

  field :job_level do |jh|
    jh.job_level&.name
  end
end

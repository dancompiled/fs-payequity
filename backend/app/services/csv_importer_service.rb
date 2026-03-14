class CsvImporterService
  GENDER_MAP = {
    "männlich" => "male", "male" => "male", "m" => "male", "mann" => "male",
    "weiblich" => "female", "female" => "female", "f" => "female", "frau" => "female", "w" => "female",
    "divers" => "diverse", "diverse" => "diverse", "d" => "diverse"
  }.freeze

  def initialize(file, user)
    @file = file
    @user = user
    @errors = []
    @employees = []
  end

  def call
    content = @file.read.force_encoding("UTF-8")
    lines = content.strip.split("\n")

    if lines.size < 2
      return failure(I18n.t('errors.csv_no_data'))
    end

    headers = lines[0].split(";").map { |h| h.strip.downcase }
    header_map = build_header_map(headers)

    lines[1..].each_with_index do |line, idx|
      row = line.strip
      next if row.blank?

      values = row.split(";").map(&:strip)
      parse_row(values, header_map, idx + 2) # +2 for 1-indexed + header
    end

    csv_import = CsvImport.create!(
      uploaded_by: @user,
      filename: @file.respond_to?(:original_filename) ? @file.original_filename : "upload.csv",
      total_rows: @employees.size + @errors.size,
      valid_rows: @employees.size,
      error_rows: @errors.size,
      status: @errors.any? && @employees.empty? ? :failed : :completed,
      validation_results: @errors.presence,
      completed_at: Time.current
    )

    # Create employees
    @employees.each do |attrs|
      Employee.find_or_initialize_by(employee_code: attrs[:employee_code]).tap do |emp|
        emp.assign_attributes(attrs)
        emp.save!
      end
    end

    { import: csv_import, status: @errors.any? && @employees.empty? ? :unprocessable_entity : :created }
  end

  private

  def build_header_map(headers)
    map = {}
    headers.each_with_index do |h, i|
      map[:id] = i if h.include?("id") && !h.include?("family") && !h.include?("level")
      map[:name] = i if h.include?("name") && !h.include?("family")
      map[:gender] = i if h.include?("geschlecht") || h.include?("gender")
      map[:position] = i if h.include?("position")
      map[:job_family] = i if h.include?("family") || h.include?("jobfamily")
      map[:job_level] = i if h.include?("level") || h.include?("joblevel")
      map[:department] = i if h.include?("abteilung") || h.include?("department")
      map[:manager] = i if h.include?("manager") || h.include?("vorgesetzt")
      map[:base_salary] = i if h.include?("grundgehalt") || h.include?("base")
      map[:allowances] = i if h.include?("zulagen") || h.include?("allowance")
      map[:bonuses] = i if h.include?("boni") || h.include?("bonus")
      map[:overtime_pay] = i if h.include?("überstunden") || h.include?("overtime")
      map[:start_date] = i if h.include?("start") || h.include?("datum") || h.include?("date")
    end
    map
  end

  def parse_row(values, hmap, line_num)
    employee_code = val(values, hmap, :id)
    unless employee_code.present?
      @errors << { line: line_num, error: I18n.t('errors.missing_employee_id') }
      return
    end

    gender_raw = val(values, hmap, :gender)&.downcase&.strip
    gender = GENDER_MAP[gender_raw] || "diverse"

    base_salary = val(values, hmap, :base_salary).to_f

    # Resolve job family/level by name
    family_name = val(values, hmap, :job_family)
    level_name = val(values, hmap, :job_level)
    job_family = JobFamily.find_by(name: family_name) if family_name.present?
    job_level = job_family&.job_levels&.find_by(name: level_name) if level_name.present?

    @employees << {
      employee_code: employee_code,
      gender: gender,
      position: val(values, hmap, :position) || "Unknown",
      job_family: job_family,
      job_level: job_level,
      organization_unit: val(values, hmap, :department),
      department: val(values, hmap, :department),
      manager: val(values, hmap, :manager),
      base_salary: base_salary,
      allowances: val(values, hmap, :allowances).to_f,
      bonuses: val(values, hmap, :bonuses).to_f,
      overtime_pay: val(values, hmap, :overtime_pay).to_f,
      hire_date: parse_date(val(values, hmap, :start_date)),
    }
  rescue => e
    @errors << { line: line_num, error: e.message }
  end

  def val(values, hmap, key)
    idx = hmap[key]
    idx ? values[idx] : nil
  end

  def parse_date(str)
    return nil if str.blank?
    Date.parse(str)
  rescue
    nil
  end

  def failure(message)
    import = CsvImport.create!(
      uploaded_by: @user,
      filename: @file.respond_to?(:original_filename) ? @file.original_filename : "upload.csv",
      total_rows: 0, valid_rows: 0, error_rows: 1,
      status: :failed,
      validation_results: [{ error: message }],
      completed_at: Time.current
    )
    { import: import, status: :unprocessable_entity }
  end
end

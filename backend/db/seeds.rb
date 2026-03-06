# Demo company
company = Company.find_or_create_by!(slug: "demo-gmbh") do |c|
  c.name = "Demo GmbH"
  c.country = "DE"
  c.employee_threshold = 250
end

# Admin user (password: password123)
ActsAsTenant.with_tenant(company) do
  admin = User.find_or_create_by!(email: "admin@demo.de") do |u|
    u.first_name = "Admin"
    u.last_name = "User"
    u.password = "password123"
    u.role = :admin
  end

  # Wizard state
  WizardState.find_or_create_by!(company: company) do |ws|
    ws.current_step = 0
  end

  # EU Criteria Dimensions with sub-criteria and levels
  dimensions_data = [
    {
      key: :skills,
      name: "Kompetenzen",
      description: "Erforderliche fachliche, methodische und soziale Kompetenzen zur Ausübung der Tätigkeit.",
      sort_order: 0,
      sub_criteria: [
        { name: "Fachliche Qualifikation", description: "Erforderliche Ausbildung und Zertifizierungen", sort_order: 0 },
        { name: "Berufserfahrung", description: "Jahre relevanter Berufserfahrung", sort_order: 1 },
        { name: "Sprachkenntnisse", description: "Erforderliche Sprachkenntnisse", sort_order: 2 },
        { name: "IT-Kenntnisse", description: "Technische Fähigkeiten und Softwarekenntnisse", sort_order: 3 },
      ],
      levels: [
        { level: 1, title: "Elementare Kompetenzen", description: "Die Tätigkeit erfordert einfache Kenntnisse und Fertigkeiten, die nach kurzer Einweisung erlernt werden können." },
        { level: 2, title: "Grundlegende Fachkompetenzen", description: "Die Tätigkeit setzt grundlegende fachliche Kenntnisse und Fähigkeiten voraus, die durch Ausbildung oder erste Berufserfahrung erworben werden." },
        { level: 3, title: "Vertiefte Fachkompetenzen", description: "Die Tätigkeit erfordert fundierte Fachkenntnisse, methodisches Vorgehen und relevante Berufserfahrung zur selbstständigen Bearbeitung anspruchsvollerer Aufgaben." },
        { level: 4, title: "Komplexe bzw. spezialisierte Kompetenzen", description: "Die Tätigkeit verlangt umfassende oder spezialisierte Fachkompetenz, analytisches Denken sowie die Fähigkeit, komplexe Sachverhalte zu bewerten und Lösungen zu entwickeln." },
        { level: 5, title: "Übergreifende / strategische Kompetenzen", description: "Die Tätigkeit erfordert hochspezialisierte, konzeptionelle oder strategische Kompetenzen mit organisationsweiter Wirkung." },
      ],
    },
    {
      key: :effort,
      name: "Belastung",
      description: "Regelmäßige körperliche, geistige und psychische Beanspruchung durch die Tätigkeit.",
      sort_order: 1,
      sub_criteria: [
        { name: "Physische Belastung", description: "Körperliche Anforderungen der Tätigkeit", sort_order: 0 },
        { name: "Psychische Belastung", description: "Mentale Anforderungen und Stresslevel", sort_order: 1 },
        { name: "Arbeitsintensität", description: "Arbeitstempo und Deadlines", sort_order: 2 },
      ],
      levels: [
        { level: 1, title: "Sehr geringe Belastung", description: "Die Tätigkeit ist überwiegend gleichförmig, gut planbar und mit minimaler körperlicher oder psychischer Beanspruchung verbunden." },
        { level: 2, title: "Geringe bis mittlere Belastung", description: "Die Tätigkeit erfordert anhaltende Aufmerksamkeit oder zeitweise Mehrbelastung, bleibt jedoch insgesamt gut steuerbar." },
        { level: 3, title: "Mittlere Belastung", description: "Die Tätigkeit ist regelmäßig mit erhöhten geistigen, emotionalen oder körperlichen Anforderungen verbunden, z. B. durch Zeitdruck oder anspruchsvolle Interaktionen." },
        { level: 4, title: "Hohe Belastung", description: "Die Tätigkeit geht häufig mit hoher Beanspruchung einher, etwa durch komplexe Entscheidungen, hohe Verantwortung oder intensive Belastungssituationen." },
        { level: 5, title: "Sehr hohe Belastung", description: "Die Tätigkeit ist dauerhaft mit außergewöhnlich hoher physischer oder psychischer Belastung verbunden und erfordert besondere Belastbarkeit." },
      ],
    },
    {
      key: :responsibility,
      name: "Verantwortung",
      description: "Umfang der Verantwortung für Aufgaben, Entscheidungen, Menschen, Ressourcen und Ergebnisse.",
      sort_order: 2,
      sub_criteria: [
        { name: "Personalverantwortung", description: "Anzahl direkt unterstellter Mitarbeiter", sort_order: 0 },
        { name: "Budgetverantwortung", description: "Höhe des verwalteten Budgets", sort_order: 1 },
        { name: "Strategische Verantwortung", description: "Einfluss auf Unternehmensstrategie", sort_order: 2 },
        { name: "Kundenverantwortung", description: "Direkte Kundenbeziehungen", sort_order: 3 },
      ],
      levels: [
        { level: 1, title: "Ausführungsverantwortung", description: "Verantwortung für die ordnungsgemäße Ausführung klar definierter Aufgaben." },
        { level: 2, title: "Aufgaben- und Ergebnisverantwortung", description: "Verantwortung für eigene Arbeitsergebnisse oder abgegrenzte Teilaufgaben." },
        { level: 3, title: "Prozess- oder Projektverantwortung", description: "Verantwortung für Prozesse, Projekte oder Teilbereiche inklusive relevanter Entscheidungsbefugnisse." },
        { level: 4, title: "Führungs- oder Budgetverantwortung", description: "Verantwortung für Mitarbeitende, Budgets oder wesentliche Ressourcen innerhalb eines Bereichs." },
        { level: 5, title: "Gesamt- bzw. strategische Verantwortung", description: "Übergreifende Verantwortung für Organisationseinheiten, strategische Steuerung oder wesentliche wirtschaftliche Auswirkungen." },
      ],
    },
    {
      key: :working_conditions,
      name: "Arbeitsbedingungen",
      description: "Äußere und organisatorische Bedingungen, unter denen die Tätigkeit regelmäßig ausgeübt wird.",
      sort_order: 3,
      sub_criteria: [
        { name: "Arbeitsumgebung", description: "Physische Arbeitsbedingungen", sort_order: 0 },
        { name: "Arbeitszeiten", description: "Schichtarbeit, Bereitschaft, Überstunden", sort_order: 1 },
        { name: "Reisetätigkeit", description: "Erforderliche Dienstreisen", sort_order: 2 },
      ],
      levels: [
        { level: 1, title: "Sehr günstige Arbeitsbedingungen", description: "Stabile, vorhersehbare und gesundheitlich unkritische Arbeitsbedingungen." },
        { level: 2, title: "Günstige Arbeitsbedingungen", description: "Überwiegend stabile Bedingungen mit gelegentlichen Abweichungen, z. B. zeitlich oder organisatorisch." },
        { level: 3, title: "Wechselnde Arbeitsbedingungen", description: "Regelmäßig wechselnde Arbeitszeiten, -orte oder organisatorische Anforderungen." },
        { level: 4, title: "Erschwerte Arbeitsbedingungen", description: "Häufig belastende oder erschwerte Bedingungen, z. B. Schichtarbeit, erhöhte Umwelteinflüsse oder organisatorische Unsicherheiten." },
        { level: 5, title: "Besondere Arbeitsbedingungen", description: "Dauerhaft besonders belastende, gesundheitsrelevante oder risikobehaftete Arbeitsbedingungen." },
      ],
    },
  ]

  dimensions_data.each do |dim_data|
    dimension = CriteriaDimension.find_or_create_by!(key: dim_data[:key]) do |d|
      d.name = dim_data[:name]
      d.description = dim_data[:description]
      d.sort_order = dim_data[:sort_order]
    end

    dim_data[:levels].each do |lvl|
      CriteriaLevel.find_or_create_by!(dimension: dimension, level: lvl[:level]) do |cl|
        cl.title = lvl[:title]
        cl.description = lvl[:description]
      end
    end

    dim_data[:sub_criteria].each do |sc|
      SubCriterion.find_or_create_by!(dimension: dimension, name: sc[:name]) do |s|
        s.description = sc[:description]
        s.sort_order = sc[:sort_order]
      end
    end
  end

  # Default job families
  [
    { name: "Engineering", levels: ["Junior", "Mid-Level", "Senior", "Lead"] },
    { name: "Sales", levels: ["Junior", "Senior", "Manager"] },
    { name: "HR", levels: ["Specialist", "Manager"] },
  ].each do |fam_data|
    family = JobFamily.find_or_create_by!(name: fam_data[:name])
    fam_data[:levels].each_with_index do |level_name, idx|
      JobLevel.find_or_create_by!(job_family: family, name: level_name) do |jl|
        jl.sort_order = idx
      end
    end
  end

  # --- Sample Employees ---
  eng = JobFamily.find_by!(name: "Engineering")
  sales = JobFamily.find_by!(name: "Sales")
  hr = JobFamily.find_by!(name: "HR")

  eng_junior = JobLevel.find_by!(job_family: eng, name: "Junior")
  eng_mid    = JobLevel.find_by!(job_family: eng, name: "Mid-Level")
  eng_senior = JobLevel.find_by!(job_family: eng, name: "Senior")
  eng_lead   = JobLevel.find_by!(job_family: eng, name: "Lead")
  sales_junior  = JobLevel.find_by!(job_family: sales, name: "Junior")
  sales_senior  = JobLevel.find_by!(job_family: sales, name: "Senior")
  sales_manager = JobLevel.find_by!(job_family: sales, name: "Manager")
  hr_specialist = JobLevel.find_by!(job_family: hr, name: "Specialist")
  hr_manager    = JobLevel.find_by!(job_family: hr, name: "Manager")

  employees_data = [
    # Engineering - Junior (mix of genders to produce GPG)
    { code: "E001", gender: :female, position: "Junior Developer",  jf: eng, jl: eng_junior, dept: "IT", base: 42000, allow: 1000, bonus: 2000, ot: 500, hire: "2023-03-01", manager: "Anna Schmidt" },
    { code: "E002", gender: :male,   position: "Junior Developer",  jf: eng, jl: eng_junior, dept: "IT", base: 44000, allow: 1000, bonus: 2500, ot: 800, hire: "2023-06-15", manager: "Anna Schmidt" },
    { code: "E003", gender: :female, position: "Junior Developer",  jf: eng, jl: eng_junior, dept: "IT", base: 41000, allow: 1000, bonus: 2000, ot: 500, hire: "2024-01-10", manager: "Anna Schmidt" },
    { code: "E004", gender: :male,   position: "Junior Developer",  jf: eng, jl: eng_junior, dept: "IT", base: 45000, allow: 1200, bonus: 2500, ot: 600, hire: "2023-09-01", manager: "Anna Schmidt" },
    # Engineering - Mid-Level
    { code: "E005", gender: :female, position: "Developer",         jf: eng, jl: eng_mid,    dept: "IT", base: 52000, allow: 2000, bonus: 4000, ot: 1000, hire: "2021-09-12", manager: "Thomas Fischer" },
    { code: "E006", gender: :male,   position: "Developer",         jf: eng, jl: eng_mid,    dept: "IT", base: 55000, allow: 2000, bonus: 5000, ot: 1200, hire: "2021-06-01", manager: "Thomas Fischer" },
    { code: "E007", gender: :female, position: "Developer",         jf: eng, jl: eng_mid,    dept: "IT", base: 53000, allow: 2000, bonus: 4500, ot: 1000, hire: "2022-02-15", manager: "Thomas Fischer" },
    { code: "E008", gender: :male,   position: "Developer",         jf: eng, jl: eng_mid,    dept: "IT", base: 57000, allow: 2500, bonus: 5000, ot: 1500, hire: "2020-11-01", manager: "Thomas Fischer" },
    { code: "E009", gender: :diverse, position: "Developer",        jf: eng, jl: eng_mid,    dept: "IT", base: 54000, allow: 2000, bonus: 4500, ot: 1000, hire: "2022-08-01", manager: "Thomas Fischer" },
    # Engineering - Senior
    { code: "E010", gender: :female, position: "Senior Developer",  jf: eng, jl: eng_senior, dept: "IT", base: 72000, allow: 3000, bonus: 8000, ot: 2000, hire: "2019-03-15", manager: "Thomas Fischer" },
    { code: "E011", gender: :male,   position: "Senior Developer",  jf: eng, jl: eng_senior, dept: "IT", base: 78000, allow: 3500, bonus: 9000, ot: 2000, hire: "2018-07-01", manager: "Thomas Fischer" },
    { code: "E012", gender: :female, position: "Senior Developer",  jf: eng, jl: eng_senior, dept: "IT", base: 70000, allow: 3000, bonus: 7500, ot: 1500, hire: "2020-01-15", manager: "Thomas Fischer" },
    { code: "E013", gender: :male,   position: "Senior Developer",  jf: eng, jl: eng_senior, dept: "IT", base: 80000, allow: 4000, bonus: 10000, ot: 2500, hire: "2017-05-01", manager: "Thomas Fischer" },
    { code: "E014", gender: :male,   position: "Senior Developer",  jf: eng, jl: eng_senior, dept: "IT", base: 76000, allow: 3500, bonus: 8500, ot: 2000, hire: "2019-09-01", manager: "Thomas Fischer" },
    # Engineering - Lead
    { code: "E015", gender: :male,   position: "Lead Developer",    jf: eng, jl: eng_lead,   dept: "IT", base: 88000, allow: 5000, bonus: 10000, ot: 2000, hire: "2016-09-20", manager: nil },
    { code: "E016", gender: :female, position: "Lead Developer",    jf: eng, jl: eng_lead,   dept: "IT", base: 82000, allow: 4000, bonus: 9000,  ot: 1500, hire: "2018-01-15", manager: nil },
    # Sales - Junior
    { code: "E017", gender: :female, position: "Junior Sales",      jf: sales, jl: sales_junior,  dept: "Sales", base: 38000, allow: 1500, bonus: 3000, ot: 500,  hire: "2024-01-15", manager: "Lisa Weber" },
    { code: "E018", gender: :male,   position: "Junior Sales",      jf: sales, jl: sales_junior,  dept: "Sales", base: 37000, allow: 1500, bonus: 2800, ot: 500,  hire: "2024-03-01", manager: "Lisa Weber" },
    { code: "E019", gender: :female, position: "Junior Sales",      jf: sales, jl: sales_junior,  dept: "Sales", base: 39000, allow: 1500, bonus: 3200, ot: 500,  hire: "2023-08-15", manager: "Lisa Weber" },
    # Sales - Senior
    { code: "E020", gender: :male,   position: "Senior Sales",      jf: sales, jl: sales_senior,  dept: "Sales", base: 62000, allow: 4000, bonus: 10000, ot: 1500, hire: "2020-04-15", manager: "Lisa Weber" },
    { code: "E021", gender: :female, position: "Senior Sales",      jf: sales, jl: sales_senior,  dept: "Sales", base: 58000, allow: 3000, bonus: 8000,  ot: 1000, hire: "2021-01-01", manager: "Lisa Weber" },
    { code: "E022", gender: :male,   position: "Senior Sales",      jf: sales, jl: sales_senior,  dept: "Sales", base: 64000, allow: 4000, bonus: 11000, ot: 2000, hire: "2019-06-01", manager: "Lisa Weber" },
    # Sales - Manager
    { code: "E023", gender: :female, position: "Sales Manager",     jf: sales, jl: sales_manager, dept: "Sales", base: 75000, allow: 5000, bonus: 12000, ot: 2000, hire: "2018-01-10", manager: nil },
    { code: "E024", gender: :male,   position: "Sales Manager",     jf: sales, jl: sales_manager, dept: "Sales", base: 82000, allow: 5500, bonus: 14000, ot: 2500, hire: "2017-06-01", manager: nil },
    # HR - Specialist
    { code: "E025", gender: :female, position: "HR Specialist",     jf: hr, jl: hr_specialist, dept: "HR", base: 45000, allow: 2000, bonus: 3000, ot: 500, hire: "2022-02-28", manager: "Daniel Hoffmann" },
    { code: "E026", gender: :male,   position: "HR Specialist",     jf: hr, jl: hr_specialist, dept: "HR", base: 47000, allow: 2000, bonus: 3500, ot: 800, hire: "2021-07-01", manager: "Daniel Hoffmann" },
    { code: "E027", gender: :female, position: "HR Specialist",     jf: hr, jl: hr_specialist, dept: "HR", base: 44000, allow: 1500, bonus: 2800, ot: 500, hire: "2023-05-01", manager: "Daniel Hoffmann" },
    # HR - Manager
    { code: "E028", gender: :male,   position: "HR Manager",        jf: hr, jl: hr_manager,    dept: "HR", base: 62000, allow: 3000, bonus: 6000, ot: 1000, hire: "2017-11-05", manager: nil },
    { code: "E029", gender: :female, position: "HR Manager",        jf: hr, jl: hr_manager,    dept: "HR", base: 60000, allow: 3000, bonus: 5500, ot: 800,  hire: "2019-03-01", manager: nil },
  ]

  employees_data.each do |ed|
    emp = Employee.find_or_create_by!(employee_code: ed[:code]) do |e|
      e.gender = ed[:gender]
      e.position = ed[:position]
      e.job_family = ed[:jf]
      e.job_level = ed[:jl]
      e.department = ed[:dept]
      e.base_salary = ed[:base]
      e.allowances = ed[:allow]
      e.bonuses = ed[:bonus]
      e.overtime_pay = ed[:ot]
      e.hire_date = ed[:hire]
      e.manager = ed[:manager]
    end

    # Add salary history for employees hired before 2023 (simulate progression)
    if emp.hire_date && emp.hire_date < Date.new(2023, 1, 1)
      years_employed = (Date.today - emp.hire_date).to_i / 365
      current_base = emp.base_salary.to_f

      years_employed.downto(1) do |years_ago|
        historical_base = (current_base * (1 - 0.04 * years_ago)).round(2)
        historical_total = historical_base + emp.allowances.to_f + emp.bonuses.to_f + emp.overtime_pay.to_f
        date = emp.hire_date + (years_employed - years_ago).years

        SalaryHistory.find_or_create_by!(employee: emp, effective_date: date) do |sh|
          sh.base_salary = historical_base
          sh.allowances = emp.allowances
          sh.bonuses = emp.bonuses
          sh.overtime_pay = emp.overtime_pay
          sh.total_compensation = historical_total
          sh.change_reason = years_ago == years_employed ? "Einstieg" : "Gehaltsanpassung"
        end
      end

      # Current salary
      SalaryHistory.find_or_create_by!(employee: emp, effective_date: Date.new(2025, 1, 1)) do |sh|
        sh.base_salary = emp.base_salary
        sh.allowances = emp.allowances
        sh.bonuses = emp.bonuses
        sh.overtime_pay = emp.overtime_pay
        sh.total_compensation = emp.total_compensation
        sh.change_reason = "Gehaltsanpassung"
      end
    end

    # Add job history entry for current position
    JobHistory.find_or_create_by!(employee: emp, start_date: emp.hire_date || Date.today) do |jh|
      jh.position = emp.position
      jh.job_family = emp.job_family
      jh.job_level = emp.job_level
    end
  end

  # --- Audit Events (sample activity) ---
  # Enum values: upload, edit, delete_action, generate, login, logout, export
  [
    { event_type: :login,    action: "Login",                target: "System" },
    { event_type: :upload,   action: "Daten hochgeladen",    target: "employees_2025.csv" },
    { event_type: :edit,     action: "Job Family erstellt",  target: "Engineering" },
    { event_type: :edit,     action: "Job Family erstellt",  target: "Sales" },
    { event_type: :edit,     action: "Job Family erstellt",  target: "HR" },
    { event_type: :edit,     action: "Kriterium bearbeitet", target: "Physische Belastung" },
    { event_type: :generate, action: "Report generiert",     target: "Jahresbericht 2024" },
  ].each do |ae|
    AuditEvent.create!(
      event_type: ae[:event_type],
      action: ae[:action],
      target: ae[:target],
      user: admin,
    )
  end

  puts "Seeded: Company '#{company.name}', Admin '#{admin.email}', #{Employee.count} employees, 4 criteria dimensions, 3 job families, #{AuditEvent.count} audit events"
end

# Register uuid type for SQLite adapter so schema.rb can dump and load UUID columns
Rails.application.config.to_prepare do
  if defined?(ActiveRecord::ConnectionAdapters::SQLite3Adapter)
    ActiveRecord::ConnectionAdapters::SQLite3Adapter::NATIVE_DATABASE_TYPES[:uuid] = { name: "varchar", limit: 36 }
  end
end

# Also set it immediately for schema dump tasks
if defined?(ActiveRecord::ConnectionAdapters::SQLite3Adapter)
  ActiveRecord::ConnectionAdapters::SQLite3Adapter::NATIVE_DATABASE_TYPES[:uuid] = { name: "varchar", limit: 36 }
end

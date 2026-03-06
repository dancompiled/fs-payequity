class ApplicationRecord < ActiveRecord::Base
  primary_abstract_class

  before_create :set_uuid

  private

  def set_uuid
    self.id ||= SecureRandom.uuid if self.class.columns_hash["id"]&.sql_type == "uuid"
  end
end

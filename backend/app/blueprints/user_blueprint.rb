class UserBlueprint < Blueprinter::Base
  identifier :id

  fields :email, :first_name, :last_name, :role, :is_active, :last_login_at

  field :full_name do |user|
    user.full_name
  end

  field :company_id do |user|
    user.company_id
  end
end

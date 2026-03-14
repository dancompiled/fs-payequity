Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  namespace :api do
    namespace :v1 do
      # Auth
      post "auth/login", to: "auth#login"
      delete "auth/logout", to: "auth#logout"
      get "auth/me", to: "auth#me"

      # Employees
      resources :employees do
        collection do
          post :import_csv
        end
      end

      # Job Architecture
      resources :job_families do
        resources :job_levels, shallow: true
      end

      # Criteria
      resources :criteria_dimensions, only: [:index, :show, :update] do
        resources :sub_criteria, shallow: true
        resources :criteria_levels, shallow: true
      end

      # Requirements Profiles
      resources :requirements_profiles do
        resources :profile_evaluations, shallow: true
        resources :manager_review_requests, shallow: true, only: [:index, :create, :show]
      end

      # Comparison Groups
      resources :comparison_groups, only: [:index, :show] do
        collection do
          post :compute
        end
      end

      # Reports
      resources :reports

      # Audit
      resources :audit_events, only: [:index]
      resources :audit_documents

      # Wizard
      resource :wizard_state, only: [:show, :update]

      # CSV Imports
      resources :csv_imports, only: [:index, :show, :create]
    end
  end

  # Catch-all: serve frontend SPA for any non-API route
  get "*path", to: "frontend#index", constraints: ->(req) { !req.path.start_with?("/api", "/rails", "/frontend") }
  root "frontend#index"
end

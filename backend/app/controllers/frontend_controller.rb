class FrontendController < ActionController::Base
  def index
    file = Rails.root.join("public", "index.html")
    if file.exist?
      render file: file, layout: false, content_type: "text/html"
    else
      render plain: "Frontend not built. Run: cd frontend && npm run build", status: 503
    end
  end
end

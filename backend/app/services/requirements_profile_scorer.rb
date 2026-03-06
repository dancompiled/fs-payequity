class RequirementsProfileScorer
  def initialize(profile)
    @profile = profile
  end

  def call
    evals = @profile.profile_evaluations.includes(sub_criterion: :dimension)
    return nil if evals.empty?

    # Group evaluations by dimension
    by_dimension = evals.group_by { |e| e.sub_criterion.dimension }

    dimension_scores = by_dimension.map do |dimension, dim_evals|
      avg = dim_evals.sum(&:value).to_f / dim_evals.size
      {
        dimension_id: dimension.id,
        dimension_key: dimension.key,
        dimension_name: dimension.name,
        sub_criteria_count: dim_evals.size,
        average_score: avg.round(2)
      }
    end

    total = dimension_scores.sum { |d| d[:average_score] } / dimension_scores.size

    @profile.update!(total_score: total.round(2))

    {
      dimensions: dimension_scores,
      total_score: total.round(2)
    }
  end
end

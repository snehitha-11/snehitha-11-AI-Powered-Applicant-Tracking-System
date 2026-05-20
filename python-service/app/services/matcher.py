"""
Job Matcher Service
Compares resume data against job requirements and produces match scores.
"""

def match_resume_to_job(resume_data, job_data):
    """
    Match a resume against a job posting.
    Returns match_score (0-100), missing_skills, and recommendations.
    """
    resume_skills = [s.lower() for s in resume_data.get('skills', [])]
    required_skills = [s.lower() for s in job_data.get('required_skills', [])]
    resume_years = resume_data.get('years_of_experience', 0)
    min_exp = job_data.get('min_experience', 0)
    max_exp = job_data.get('max_experience', 99)

    # ─── Skill Match Score (50% weight) ───
    if required_skills:
        matched = [s for s in required_skills if s in resume_skills]
        skill_score = (len(matched) / len(required_skills)) * 100
    else:
        skill_score = 50  # No requirements = neutral

    # ─── Experience Match Score (30% weight) ───
    if resume_years >= min_exp and resume_years <= max_exp:
        exp_score = 100
    elif resume_years < min_exp:
        gap = min_exp - resume_years
        exp_score = max(0, 100 - (gap * 20))
    else:
        exp_score = max(60, 100 - ((resume_years - max_exp) * 5))

    # ─── Overall Fit Score (20% weight) ───
    extra_skills = len([s for s in resume_skills if s not in required_skills])
    fit_score = min(100, 50 + extra_skills * 5)

    # ─── Weighted Total ───
    total_score = round(skill_score * 0.5 + exp_score * 0.3 + fit_score * 0.2, 1)
    total_score = min(100, max(0, total_score))

    # ─── Missing Skills ───
    missing = [s.title() for s in required_skills if s not in resume_skills]

    # ─── Recommendations ───
    recommendations = []
    if missing:
        top_missing = missing[:5]
        recommendations.append(f"Consider learning: {', '.join(top_missing)}")
    if resume_years < min_exp:
        recommendations.append(f"This role requires {min_exp}+ years of experience. Consider gaining more experience or targeting similar junior roles.")
    if skill_score >= 80:
        recommendations.append("Strong skill match! Highlight these skills prominently in your application.")
    if skill_score < 40:
        recommendations.append("Consider upskilling in the required technologies before applying.")
    if not recommendations:
        recommendations.append("Great match! Your profile aligns well with this role.")

    return {
        'match_score': total_score,
        'skill_score': round(skill_score, 1),
        'experience_score': round(exp_score, 1),
        'fit_score': round(fit_score, 1),
        'missing_skills': missing,
        'matched_skills': [s.title() for s in required_skills if s in resume_skills],
        'recommendations': recommendations,
    }

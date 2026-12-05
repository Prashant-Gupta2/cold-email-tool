from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


def normalize(value):
    return value.strip().lower()


def find_common_items(first, second):
    second_set = {
        normalize(item)
        for item in second
        if item.strip()
    }

    return list(dict.fromkeys([
        item for item in first
        if normalize(item) in second_set
    ]))


def build_candidate_text(candidate):

    return " ".join([
        " ".join(candidate.skills),
        " ".join(candidate.education),
        candidate.experience,
        " ".join(candidate.previousCompanies),
        " ".join(candidate.interests),
        candidate.preferredRole
    ])


def build_founder_text(startup, founder):

    return " ".join([
        startup.description,
        startup.industry,
        " ".join(startup.techStack),
        " ".join(startup.relevantRoles),
        " ".join(startup.interests),
        " ".join(founder.education),
        " ".join(founder.experience),
        " ".join(founder.interests),
        founder.bio
    ])


def match_founders(candidate, startups):

    candidate_text = build_candidate_text(candidate)

    founder_records = []
    documents = [candidate_text]

    # Prepare individual founder documents
    for startup in startups:

        for founder in startup.founders:

            founder_text = build_founder_text(
                startup,
                founder
            )

            documents.append(founder_text)

            founder_records.append({
                "startup": startup,
                "founder": founder
            })

    if not founder_records:
        return []

    # Convert text into numerical vectors
    vectorizer = TfidfVectorizer(
        stop_words="english",
        ngram_range=(1, 2)
    )

    try:
        vectors = vectorizer.fit_transform(documents)

        # Compare candidate vector with founder vectors
        similarities = cosine_similarity(
            vectors[0:1],
            vectors[1:]
        ).flatten()

    except ValueError:
        similarities = [0.0] * len(founder_records)

    recommendations = []

    for index, record in enumerate(founder_records):

        startup = record["startup"]
        founder = record["founder"]

        similarity = float(similarities[index])

        # Find matching skills
        common_skills = find_common_items(
            candidate.skills,
            startup.techStack
        )

        # Find common education
        common_education = find_common_items(
            candidate.education,
            founder.education
        )

        # Find common interests
        common_interests = find_common_items(
            candidate.interests,
            startup.interests + founder.interests
        )

        # Check preferred role
        role_match = (
            bool(candidate.preferredRole.strip())
            and normalize(candidate.preferredRole) in [
                normalize(role)
                for role in startup.relevantRoles
            ]
        )

        # Calculate individual scores
        skill_score = (
            len(common_skills) /
            max(len(set(map(normalize, candidate.skills))), 1)
        )

        education_score = (
            1.0 if common_education else 0.0
        )

        interest_score = (
            len(common_interests) /
            max(len(set(map(normalize, candidate.interests))), 1)
        )

        role_score = 1.0 if role_match else 0.0

        # Weighted matching
        weighted_scores = [
            (similarity, 0.50)
        ]

        # Only use components with available data
        if candidate.skills and startup.techStack:
            weighted_scores.append((skill_score, 0.20))

        if candidate.education and founder.education:
            weighted_scores.append((education_score, 0.10))

        if candidate.preferredRole and startup.relevantRoles:
            weighted_scores.append((role_score, 0.15))

        if candidate.interests and (
            startup.interests or founder.interests
        ):
            weighted_scores.append((interest_score, 0.05))

        total_weight = sum(
            weight for score, weight in weighted_scores
        )

        final_score = sum(
            score * weight
            for score, weight in weighted_scores
        ) / total_weight

        # Generate understandable matching reasons
        reasons = []

        if common_skills:
            reasons.append(
                "Matching technical skills: " +
                ", ".join(common_skills)
            )

        if common_education:
            reasons.append(
                "Common education: " +
                ", ".join(common_education)
            )

        if role_match:
            reasons.append(
                f"Relevant career role: {candidate.preferredRole}"
            )

        if common_interests:
            reasons.append(
                "Matching interests: " +
                ", ".join(common_interests)
            )

        if not reasons:
            reasons.append(
                "Ranked by profile and company text similarity"
            )

        recommendations.append({
            "startupId": startup.id,
            "founderId": founder.id,
            "companyName": startup.companyName,
            "founderName": founder.name,
            "designation": founder.designation,
            "industry": startup.industry,
            "website": startup.website,
            "description": startup.description,
            "matchScore": round(final_score * 100, 2),
            "commonSkills": common_skills,
            "commonEducation": common_education,
            "commonInterests": common_interests,
            "roleMatch": role_match,
            "reasons": reasons
        })

    # Sort by highest matching score
    recommendations.sort(
        key=lambda item: item["matchScore"],
        reverse=True
    )

    return recommendations
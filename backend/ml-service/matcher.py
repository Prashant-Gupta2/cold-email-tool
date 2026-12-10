from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


# Normalize text for case-insensitive comparison
def normalize(value):
    return (value or "").strip().lower()


# Remove empty values and case-insensitive duplicates
def normalize_items(items):
    return {
        normalize(item)
        for item in (items or [])
        if normalize(item)
    }


# Find common items without duplicates
def find_common_items(first, second):

    second_set = normalize_items(second)

    seen = set()
    common = []

    for item in (first or []):

        normalized = normalize(item)

        if (
            normalized
            and normalized in second_set
            and normalized not in seen
        ):
            common.append(item.strip())
            seen.add(normalized)

    return common


# Safely combine list items
def join_items(items):
    return " ".join(
        item.strip()
        for item in (items or [])
        if item and item.strip()
    )


# Build candidate text document
def build_candidate_text(candidate):

    return " ".join([
        join_items(candidate.skills),
        join_items(candidate.education),
        candidate.experience or "",
        join_items(candidate.previousCompanies),
        join_items(candidate.interests),
        candidate.preferredRole or ""
    ])


# Build founder text document
def build_founder_text(startup, founder):

    return " ".join([
        startup.description or "",
        startup.industry or "",
        join_items(startup.techStack),
        join_items(startup.relevantRoles),
        join_items(startup.interests),
        join_items(founder.education),
        join_items(founder.experience),
        join_items(founder.interests),
        founder.bio or ""
    ])


def explain_text_match(startup, shared_weights, feature_names, analyze, skill_labels):
    # Each product is the contribution of a shared feature to cosine similarity.
    ranked = sorted(
        zip(shared_weights.indices, shared_weights.data),
        key=lambda item: (-item[1], item[0])
    )
    words = [feature_names[i] for i, _ in ranked if " " not in feature_names[i]]
    description = set(analyze(startup.description))
    in_description = [word for word in words if word in description]
    choices = in_description or words
    word = next((word for word in choices if word in skill_labels), choices[0])
    label = skill_labels.get(word, word)
    source = "company description" if in_description else "founder listing"
    return f"Your profile and the {source} for {startup.companyName} both mention “{label}”."


# Main founder matching function
def match_founders(candidate, startups):

    candidate_text = build_candidate_text(candidate)

    founder_records = []
    documents = [candidate_text]

    # Prepare individual founder documents
    for startup in (startups or []):

        for founder in (startup.founders or []):

            founder_text = build_founder_text(
                startup,
                founder
            )

            documents.append(founder_text)

            founder_records.append({
                "startup": startup,
                "founder": founder
            })

    # Return empty result if no founders exist
    if not founder_records:
        return []

    # Convert text into numerical vectors
    vectorizer = TfidfVectorizer(
        stop_words="english",
        ngram_range=(1, 2)
    )
    analyze = vectorizer.build_analyzer()
    skill_labels = {normalize(skill): skill.strip() for skill in candidate.skills}

    try:

        vectors = vectorizer.fit_transform(documents)
        feature_names = vectorizer.get_feature_names_out()

        # Compare candidate vector with founder vectors
        similarities = cosine_similarity(
            vectors[0:1],
            vectors[1:]
        ).flatten()

    except ValueError:

        # Handle empty vocabulary
        similarities = [0.0] * len(founder_records)

    recommendations = []

    # Normalize candidate information once
    candidate_skills = normalize_items(candidate.skills)

    candidate_education = normalize_items(
        candidate.education
    )

    candidate_interests = normalize_items(
        candidate.interests
    )

    preferred_role = normalize(candidate.preferredRole)

    for index, record in enumerate(founder_records):

        startup = record["startup"]
        founder = record["founder"]

        # Keep similarity between 0 and 1
        similarity = max(
            0.0,
            min(1.0, float(similarities[index]))
        )

        # Combine startup and founder interests
        all_interests = (
            (startup.interests or []) +
            (founder.interests or [])
        )

        # Find matching technical skills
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
            all_interests
        )

        # Check preferred job role
        role_match = bool(
            preferred_role
            and preferred_role in normalize_items(
                startup.relevantRoles
            )
        )

        # ---------------------------------
        # Calculate individual scores
        # ---------------------------------

        skill_score = (
            len(common_skills) /
            max(len(candidate_skills), 1)
        )

        education_score = (
            1.0 if common_education else 0.0
        )

        interest_score = (
            len(common_interests) /
            max(len(candidate_interests), 1)
        )

        role_score = (
            1.0 if role_match else 0.0
        )

        # ---------------------------------
        # Dynamic weighted matching
        # ---------------------------------

        # Text similarity: 50%
        weighted_scores = [
            (similarity, 0.50)
        ]

        # Technical skills: 20%
        if (
            candidate_skills
            and normalize_items(startup.techStack)
        ):
            weighted_scores.append(
                (skill_score, 0.20)
            )

        # Education: 10%
        if (
            candidate_education
            and normalize_items(founder.education)
        ):
            weighted_scores.append(
                (education_score, 0.10)
            )

        # Preferred role: 15%
        if (
            preferred_role
            and normalize_items(startup.relevantRoles)
        ):
            weighted_scores.append(
                (role_score, 0.15)
            )

        # Interests: 5%
        if (
            candidate_interests
            and normalize_items(all_interests)
        ):
            weighted_scores.append(
                (interest_score, 0.05)
            )

        # Calculate total available weight
        total_weight = sum(
            weight
            for score, weight in weighted_scores
        )

        # Calculate final weighted score
        final_score = sum(
            score * weight
            for score, weight in weighted_scores
        ) / total_weight

        # Ensure final score remains between 0 and 1
        final_score = max(
            0.0,
            min(1.0, final_score)
        )

        # Convert into percentage
        match_score = round(final_score * 100, 2)

        # ---------------------------------
        # Generate matching reasons
        # ---------------------------------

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
                f"Relevant career role: "
                f"{candidate.preferredRole}"
            )

        if common_interests:
            reasons.append(
                "Matching interests: " +
                ", ".join(common_interests)
            )

        if not reasons:

            if similarity > 0:
                shared_weights = vectors[0:1].multiply(vectors[index + 1:index + 2])
                reasons.append(
                    explain_text_match(
                        startup, shared_weights.tocsr(), feature_names, analyze, skill_labels
                    )
                )
            else:
                reasons.append(
                    "No significant matching information found"
                )

        # ---------------------------------
        # Prepare API response
        # ---------------------------------

        recommendations.append({
            "startupId": startup.id,
            "founderId": founder.id,
            "companyName": startup.companyName,
            "founderName": founder.name,
            "designation": founder.designation,
            "industry": startup.industry,
            "website": startup.website,
            "description": startup.description,
            "matchScore": match_score,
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

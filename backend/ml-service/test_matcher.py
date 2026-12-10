import unittest

from matcher import match_founders
from schemas import Candidate, Founder, Startup


class MatchReasonTests(unittest.TestCase):
    def recommendation(self, skills, description="", bio="", tech_stack=()):
        startup = Startup(
            id="startup",
            companyName="Example",
            description=description,
            techStack=list(tech_stack),
            founders=[Founder(id="founder", name="Founder", bio=bio)]
        )
        return match_founders(Candidate(skills=skills), [startup])[0]

    def test_names_a_shared_skill_from_the_company_description(self):
        result = self.recommendation(["Java", "JavaScript"], "Build tools with JavaScript.")
        self.assertEqual(result["reasons"], [
            "Your profile and the company description for Example both mention “JavaScript”."
        ])
        self.assertEqual(result["commonSkills"], [])

    def test_distinguishes_a_founder_bio_from_the_company_description(self):
        result = self.recommendation(["Python"], "Inventory systems", "Writes Python.")
        self.assertIn("founder listing for Example both mention “Python”", result["reasons"][0])

    def test_preserves_an_explicit_tech_stack_match(self):
        result = self.recommendation(["Python"], tech_stack=["python"])
        self.assertEqual(result["commonSkills"], ["Python"])
        self.assertIn("Matching technical skills: Python", result["reasons"])

    def test_no_evidence_for_an_unrelated_or_empty_profile(self):
        for skills, description in [(["Java"], "JavaScript"), ([], "the and")]:
            with self.subTest(skills=skills):
                result = self.recommendation(skills, description)
                self.assertEqual(result["matchScore"], 0)
                self.assertEqual(result["reasons"], ["No significant matching information found"])


if __name__ == "__main__":
    unittest.main()

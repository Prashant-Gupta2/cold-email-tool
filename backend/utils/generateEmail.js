const findCommonItems = (first = [], second = []) => {
  const secondSet = new Set(
    second.map(item => item.trim().toLowerCase())
  );

  return [...new Set(
    first.filter(item =>
      secondSet.has(item.trim().toLowerCase())
    )
  )];
};

const generateEmail = (profile, startup, founder) => {

  const commonSkills = findCommonItems(
    profile.skills,
    startup.techStack
  );

  const commonEducation = findCommonItems(
    profile.education,
    founder.education
  );

  const commonInterests = findCommonItems(
    profile.interests,
    startup.interests
  );

  const role = profile.preferredRole || "Software Developer";

  const skills = commonSkills.length
    ? commonSkills.slice(0, 4)
    : profile.skills.slice(0, 4);

  const firstName = founder.name.split(" ")[0];

  const subject =
    `Exploring ${role} opportunities at ${startup.companyName}`;

  let introduction =
    `My name is ${profile.fullName}, and I am interested in ${role} opportunities.`;

  if (skills.length) {
    introduction +=
      ` My technical skills include ${skills.join(", ")}.`;
  }

  let personalization =
    `I came across ${startup.companyName} while exploring companies in the ${startup.industry} space.`;

  if (commonEducation.length) {
    personalization +=
      ` I noticed that we share an educational background in ${commonEducation.join(", ")}.`;
  }

  if (commonInterests.length) {
    personalization +=
      ` I am particularly interested in ${commonInterests.join(", ")}.`;
  }

  if (commonSkills.length) {
    personalization +=
      ` My experience with ${commonSkills.join(", ")} aligns with the technologies listed in your company profile.`;
  }

  let links = "";

  if (profile.github) {
    links += `\nGitHub: ${profile.github}`;
  }

  if (profile.portfolio) {
    links += `\nPortfolio: ${profile.portfolio}`;
  }

  const emailBody = [
    `Hi ${firstName},`,
    "",
    introduction,
    "",
    personalization,
    "",
    `I would love to explore how I could contribute to your engineering team.`,
    "",
    `Would you be open to a brief conversation about potential opportunities?`,
    "",
    "Best regards,",
    profile.fullName + links
  ].join("\n");

  return {
    subject,
    emailBody,
    commonSkills,
    commonEducation,
    commonInterests
  };
};

module.exports = generateEmail;
const technicalSkills = [
  "HTML",
  "CSS",
  "JavaScript",
  "TypeScript",
  "React",
  "Next.js",
  "Node.js",
  "Express.js",
  "MongoDB",
  "MySQL",
  "PostgreSQL",
  "Redis",
  "Python",
  "Java",
  "C++",
  "Docker",
  "Kubernetes",
  "AWS",
  "Git",
  "GitHub",
  "REST API",
  "GraphQL",
  "Socket.IO",
  "WebSocket",
  "Machine Learning",
  "Pandas",
  "NumPy",
  "Scikit-learn",
  "Tailwind CSS",
  "Bootstrap",
  "FastAPI",
  "Django",
  "Flask",
  "Sequelize",
  "Mongoose",
  "LangChain"
];

const extractResumeData = (text) => {
  const normalizedText = text.toLowerCase();

  // Extract technical skills
  const skills = technicalSkills.filter((skill) => {
    const escaped = skill.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const pattern = new RegExp(
      `(^|[^a-zA-Z0-9_])${escaped}($|[^a-zA-Z0-9_])`,
      "i"
    );

    return pattern.test(text);
  });

  // Extract education
  const lines = text
    .split("\n")
    .map(line => line.trim())
    .filter(Boolean);

  const education = lines.filter(line =>
    /\b(b\.?sc|b\.?tech|bca|mca|m\.?tech|mba|m\.?sc|bachelor|master|university|college)\b/i
      .test(line)
  );

  // Extract GitHub link
  const github = text.match(
    /(?:https?:\/\/)?github\.com\/[a-zA-Z0-9_-]+/i
  );

  // Extract portfolio link
  const portfolio = text.match(
    /https?:\/\/[a-zA-Z0-9.-]+\.(?:vercel\.app|netlify\.app)(?:\/[^\s]*)?/i
  );

  // Suggest preferred role
  let preferredRole = "";

  if (normalizedText.includes("backend developer")) {
    preferredRole = "Backend Developer";
  } else if (normalizedText.includes("full stack") ||
             normalizedText.includes("full-stack")) {
    preferredRole = "Full Stack Developer";
  } else if (normalizedText.includes("frontend developer")) {
    preferredRole = "Frontend Developer";
  }

  return {
    skills,
    education: [...new Set(education)],
    github: github ? github[0] : "",
    portfolio: portfolio ? portfolio[0] : "",
    preferredRole
  };
};

module.exports = extractResumeData;
const SKILLS = [
  "Python", "Java", "JavaScript", "TypeScript", "SQL", "Excel", "Power BI", "Tableau", "React",
  "Spring Boot", "REST", "Git", "Docker", "Kubernetes", "AWS", "Azure", "Google Cloud", "Linux",
  "Agile", "Scrum", "Jira", "Splunk", "SIEM", "MITRE ATT&CK", "Security+", "Risk assessment",
  "Stakeholder management", "Requirements gathering", "Data analysis", "Communication", "Teamwork",
];

// Matches whole words only, so "Java" isn't found inside "JavaScript".
function mentions(text, skill) {
  const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, "i").test(text);
}

function showSkills(title, skills, className) {
  const heading = document.createElement("h2");
  heading.textContent = `${title} (${skills.length})`;
  const tags = skills.map((skill) => {
    const tag = document.createElement("span");
    tag.className = `skill ${className}`;
    tag.textContent = skill;
    return tag;
  });
  document.getElementById("results").append(heading, ...tags);
}

document.getElementById("check").addEventListener("click", () => {
  const cv = document.getElementById("cv").value;
  const job = document.getElementById("job").value;
  if (!cv.trim() || !job.trim()) {
    document.getElementById("results").textContent = "Please fill in both boxes first.";
    return;
  }

  const wanted = SKILLS.filter((skill) => mentions(job, skill));

  document.getElementById("results").replaceChildren();
  if (wanted.length === 0) {
    document.getElementById("results").textContent = "No skills from our list were found in that job advert.";
    return;
  }
  showSkills("In your CV", wanted.filter((skill) => mentions(cv, skill)), "found");
  showSkills("Missing from your CV", wanted.filter((skill) => !mentions(cv, skill)), "missing");
});

const SKILLS = [
  "Python", "Java", "JavaScript", "TypeScript", "SQL", "Excel", "Power BI", "Tableau", "React",
  "Spring Boot", "REST", "Git", "Docker", "Kubernetes", "AWS", "Azure", "Google Cloud", "Linux",
  "Agile", "Scrum", "Jira", "Splunk", "SIEM", "MITRE ATT&CK", "Security+", "Risk assessment",
  "Stakeholder management", "Requirements gathering", "Data analysis", "Communication", "Teamwork",
  "Problem solving", "User stories", "Process mapping", "Troubleshooting", "Networking",
  "Microsoft 365", "Active Directory", "Incident response", "Wireshark",
];

// Skills each role usually asks for. Used when someone types a job title instead of an advert.
const ROLES = [
  { titles: ["Business analyst"],
    skills: ["Requirements gathering", "Stakeholder management", "User stories", "Process mapping", "Data analysis", "SQL", "Excel", "Agile", "Jira", "Communication"] },
  { titles: ["Data analyst"],
    skills: ["SQL", "Excel", "Python", "Power BI", "Tableau", "Data analysis", "Stakeholder management", "Communication", "Problem solving"] },
  { titles: ["IT consultant", "Technology consultant"],
    skills: ["Stakeholder management", "Requirements gathering", "Problem solving", "Communication", "Agile", "Data analysis", "SQL", "Azure", "AWS"] },
  { titles: ["SOC analyst", "Cyber security analyst", "Cybersecurity analyst"],
    skills: ["SIEM", "Splunk", "Incident response", "MITRE ATT&CK", "Networking", "Wireshark", "Linux", "Python", "Security+", "Communication"] },
  { titles: ["Software developer", "Software engineer"],
    skills: ["Java", "Python", "JavaScript", "SQL", "Git", "REST", "Docker", "Agile", "Problem solving", "Teamwork"] },
  { titles: ["IT support"],
    skills: ["Troubleshooting", "Active Directory", "Microsoft 365", "Networking", "Linux", "Problem solving", "Communication"] },
];
const TITLE_MAX_WORDS = 12;   // anything longer is treated as a full advert

// Matches whole words only, so "Java" isn't found inside "JavaScript".
function mentions(text, skill) {
  const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "[\\s-]+");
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

  const isTitle = job.trim().split(/\s+/).length <= TITLE_MAX_WORDS;
  const roles = isTitle ? ROLES.filter((role) => role.titles.some((title) => mentions(job, title))) : [];
  // A Set removes repeats when two roles need the same skill.
  const wanted = roles.length
    ? [...new Set(roles.flatMap((role) => role.skills))]
    : SKILLS.filter((skill) => mentions(job, skill));

  document.getElementById("results").replaceChildren();
  if (wanted.length === 0) {
    document.getElementById("results").textContent = isTitle
      ? `We don't know that job title yet. Try the full advert, or one of these: ${ROLES.map((role) => role.titles[0]).join(", ")}.`
      : "No skills from our list were found in that job advert.";
    return;
  }
  if (roles.length) {
    const note = document.createElement("p");
    note.textContent = `Skills often asked for in: ${roles.map((role) => role.titles[0]).join(", ")}. Check a real advert too, as every job is different.`;
    document.getElementById("results").append(note);

    // Titles can be separated by commas or new lines. Say which ones we couldn't match.
    const typed = job.split(/[,\n]+/).map((title) => title.trim()).filter(Boolean);
    const unknown = typed.filter((text) => !roles.some((role) => role.titles.some((title) => mentions(text, title))));
    if (unknown.length) {
      const warning = document.createElement("p");
      warning.textContent = `Not included, because we don't know these titles yet: ${unknown.join(", ")}.`;
      document.getElementById("results").append(warning);
    }
  }
  showSkills("In your CV", wanted.filter((skill) => mentions(cv, skill)), "found");
  showSkills("Missing from your CV", wanted.filter((skill) => !mentions(cv, skill)), "missing");
});

// Skills to look for in a full job advert.
const SKILLS = [
  "Python", "Java", "JavaScript", "TypeScript", "SQL", "Excel", "Power BI", "Tableau", "React",
  "Spring Boot", "REST", "Git", "Docker", "Kubernetes", "AWS", "Azure", "Google Cloud", "Linux",
  "Agile", "Scrum", "Jira", "Splunk", "SIEM", "MITRE ATT&CK", "Security+", "Risk assessment",
  "Stakeholder management", "Requirements gathering", "Data analysis", "Communication", "Teamwork",
  "Problem solving", "User stories", "Process mapping", "Troubleshooting", "Networking",
  "Microsoft Office", "Active Directory", "Incident response", "Wireshark",
  "PostgreSQL", "MySQL", "MongoDB", "HTML", "CSS", "C#", "PowerPoint", "SharePoint", "ServiceNow", "Firewalls",
];

// Skills I added by hand. jobs.json only covers software, so these add people and process skills.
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
    skills: ["Troubleshooting", "Active Directory", "Microsoft Office", "Networking", "Linux", "Problem solving", "Communication"] },
];
const TITLE_MAX_WORDS = 12;   // anything longer is treated as a full advert, unless every title is known

// These are also ordinary words ("the rest of the team"), so capital letters have to match.
const CASE_SENSITIVE = new Set(["Excel", "REST", "React", "Go", "R", "Word", "Outlook", "Spark", "Unity", "Slack", "Zoom", "Windows", "Swift", "Chef", "Puppet"]);

// Matches whole words only, so "Java" isn't found inside "JavaScript".
function findName(text, name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "[\\s-]+");
  const match = text.match(new RegExp(`(?<![A-Za-z0-9])${escaped}(?![A-Za-z0-9&])`, CASE_SENSITIVE.has(name) ? "" : "i"));
  return match && match[0].replace(/\s+/g, " ");
}

// Returns the words that matched, using the skill's main name first and then its other names.
function findSkill(text, skill) {
  for (const name of [skill, ...(OTHER_NAMES[skill] || [])]) {
    const words = findName(text, name);
    if (words) return { words, isOtherName: name !== skill };
  }
  return null;
}

function mentions(text, skill) {
  return findSkill(text, skill) !== null;
}

// Finds what we know about one job title. Returns null if we don't know it.
function findJob(title, jobs) {
  const key = title.toLowerCase().replace(/\s+/g, " ").trim();
  const plain = key.replace(/^((senior|junior|graduate|trainee|entry[ -]level|lead) )+/, "");
  const known = jobs.get(key) || jobs.get(plain);
  const role = ROLES.find((item) => item.titles.some((name) => mentions(title, name)));
  if (!known && !role) return null;
  return { title: known ? known.title : role.titles[0], skills: [...(role ? role.skills : []), ...(known ? known.skills : [])] };
}

function showText(text) {
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  document.getElementById("results").append(paragraph);
}

function showSkills(section, title, skills, className, cv) {
  if (skills.length === 0) return;
  const heading = document.createElement("h3");
  heading.textContent = `${title} (${skills.length})`;
  const tags = skills.map((skill) => {
    const tag = document.createElement("span");
    tag.className = `skill ${className}`;
    tag.textContent = skill;
    const match = cv && findSkill(cv, skill);
    if (match && match.isOtherName) {
      const note = document.createElement("small");
      note.textContent = ` you wrote "${match.words}"`;
      tag.append(note);
    }
    return tag;
  });
  section.append(heading, ...tags);
}

// The score is the share of a job's skills that are in the CV. Every skill counts the same.
function scoreJob(job, cv) {
  const skills = [...new Set(job.skills)];
  const found = skills.filter((skill) => mentions(cv, skill));
  const missing = skills.filter((skill) => !mentions(cv, skill));
  return { title: job.title, found, missing, percent: Math.round((found.length / skills.length) * 100) };
}

function showJob(result, cv) {
  const section = document.createElement("section");
  section.className = "job";
  const heading = document.createElement("h2");
  heading.textContent = `${result.title}: ${result.percent}% match`;
  const bar = document.createElement("div");
  bar.className = "bar";
  const fill = document.createElement("div");
  fill.style.width = `${result.percent}%`;
  bar.append(fill);
  const working = document.createElement("p");
  working.textContent = `${result.found.length} of ${result.found.length + result.missing.length} skills are in your CV.`;
  section.append(heading, bar, working);
  showSkills(section, "In your CV", result.found, "found", cv);
  showSkills(section, "Missing from your CV", result.missing, "missing");
  document.getElementById("results").append(section);
}

document.getElementById("check").addEventListener("click", async () => {
  const jobs = await loadJobs();
  const cv = document.getElementById("cv").value;
  const job = document.getElementById("job").value;
  document.getElementById("results").replaceChildren();
  if (!cv.trim() || !job.trim()) {
    showText("Please fill in both boxes first.");
    return;
  }

  // Titles can be separated by commas or new lines.
  const typed = job.split(/[,\n]+/).map((title) => title.trim()).filter(Boolean);
  const isShort = job.trim().split(/\s+/).length <= TITLE_MAX_WORDS;
  const isTitles = isShort || (typed.length <= 10 && typed.every((title) => jobs.has(title.toLowerCase())));

  let found;
  if (isTitles) {
    const matches = typed.map((title) => ({ title, job: findJob(title, jobs) }));
    const unknown = matches.filter((match) => !match.job).map((match) => match.title);
    // A Map keeps one of each job, in case the same title was typed twice.
    found = [...new Map(matches.filter((match) => match.job).map((match) => [match.job.title, match.job])).values()];
    if (found.length === 0) {
      showText("We don't know that job title. Search for a similar one above, or paste the full advert.");
      showPhrases(cv);
      showBullets(cv);
      return;
    }
    showText("The score is how many of the job's usual skills are in your CV. It's a guide, not how employers decide. The list is mostly software, so check a real advert for everything else.");
    if (unknown.length) showText(`Not included, because we don't know these titles: ${unknown.join(", ")}.`);
  } else {
    found = [{ title: "This advert", skills: SKILLS.filter((skill) => mentions(job, skill)) }];
    if (found[0].skills.length === 0) {
      showText("No skills from our list were found in that job advert.");
      showPhrases(cv);
      showBullets(cv);
      return;
    }
    showText("The score is how many of the skills we spotted in this advert are in your CV. It's a guide, not how employers decide.");
  }
  // Best match first.
  found.map((item) => scoreJob(item, cv)).sort((a, b) => b.percent - a.percent).forEach((result) => showJob(result, cv));
  showPhrases(cv);
  showBullets(cv);
});

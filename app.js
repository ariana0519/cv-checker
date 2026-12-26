// Skills to look for in a full job advert.
const SKILLS = [
  "Python", "Java", "JavaScript", "TypeScript", "SQL", "Excel", "Power BI", "Tableau", "React",
  "Spring Boot", "REST", "Git", "Docker", "Kubernetes", "AWS", "Azure", "Google Cloud", "Linux",
  "Agile", "Scrum", "Jira", "Splunk", "SIEM", "MITRE ATT&CK", "Security+", "Risk assessment",
  "Stakeholder management", "Requirements gathering", "Data analysis", "Communication", "Teamwork",
  "Problem solving", "User stories", "Process mapping", "Troubleshooting", "Networking",
  "Microsoft Office", "Active Directory", "Incident response", "Wireshark",
  "PostgreSQL", "MySQL", "MongoDB", "HTML", "CSS", "C#", "PowerPoint", "SharePoint", "ServiceNow", "Firewalls",
  "Customer service", "Till work", "Cash handling", "Stock replenishment", "Stock control", "Visual merchandising",
  "Product knowledge", "Upselling", "Sales targets", "Leadership", "Staff training", "Rota planning", "Food hygiene",
  "Taking orders", "Handling complaints", "Phone handling", "Data entry", "Picking and packing", "Manual handling",
  "Health and safety", "Booking appointments", "Timekeeping", "Organisational skills",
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
  // The jobs file only lists software, which doesn't suit these jobs, so noSoftware leaves it out.
  { noSoftware: true, titles: ["Sales Assistant", "Retail Assistant", "Shop Assistant", "Store Assistant", "Customer Assistant", "Sales Associate", "Retail Associate", "Sales Advisor", "Cashier"],
    skills: ["Customer service", "Till work", "Cash handling", "Stock replenishment", "Visual merchandising", "Product knowledge", "Upselling", "Communication", "Teamwork", "Problem solving"] },
  { noSoftware: true, titles: ["Store Manager", "Shop Manager", "Retail Manager", "Store Supervisor", "Retail Supervisor"],
    skills: ["Customer service", "Leadership", "Staff training", "Sales targets", "Stock control", "Cash handling", "Rota planning", "Visual merchandising", "Communication", "Problem solving"] },
  { noSoftware: true, titles: ["Barista", "Waiter", "Waitress", "Bartender", "Bar Staff", "Crew Member"],
    skills: ["Customer service", "Taking orders", "Food hygiene", "Till work", "Cash handling", "Cleaning", "Upselling", "Communication", "Teamwork"] },
  { noSoftware: true, titles: ["Customer Service Advisor", "Customer Service Assistant", "Customer Service Representative", "Call Centre Agent"],
    skills: ["Customer service", "Handling complaints", "Phone handling", "Data entry", "Microsoft Office", "Problem solving", "Communication", "Teamwork"] },
  { noSoftware: true, titles: ["Warehouse Operative", "Warehouse Assistant", "Order Picker", "Stock Assistant"],
    skills: ["Picking and packing", "Stock control", "Manual handling", "Health and safety", "Timekeeping", "Teamwork"] },
  { noSoftware: true, titles: ["Receptionist"],
    skills: ["Customer service", "Phone handling", "Booking appointments", "Microsoft Office", "Data entry", "Organisational skills", "Communication"] },
];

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
  const software = known && !(role && role.noSoftware) ? known.skills : [];
  return { title: known ? known.title : role.titles[0], skills: [...(role ? role.skills : []), ...software], softwareOnly: !role };
}

const MAX_SHOWN = 6;     // longer lists start folded
const pickedTitles = [];
let openCard = null;     // the name of the enlarged card, if there is one

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

// Adds the first few items, then a button that shows the rest.
function addFolded(parent, nodes) {
  parent.append(...nodes);
  const extra = nodes.slice(MAX_SHOWN);
  if (extra.length === 0) return;
  extra.forEach((node) => { node.hidden = true; });
  const button = element("button", "more", `${extra.length} more`);
  button.type = "button";
  button.addEventListener("click", () => {
    extra.forEach((node) => { node.hidden = false; });
    button.remove();
  });
  // A list can only hold list items, so the button goes after it.
  if (parent.tagName === "UL") parent.after(button);
  else parent.append(button);
}

// The score is the share of a job's skills that are in the CV. Every skill counts the same.
function scoreJob(job, cv) {
  const skills = [...new Set(job.skills)];
  const found = skills.filter((skill) => mentions(cv, skill));
  const missing = skills.filter((skill) => !mentions(cv, skill));
  return { title: job.title, softwareOnly: job.softwareOnly, found, missing, percent: Math.round((found.length / skills.length) * 100) };
}

function skillTag(skill, className, cv) {
  const tag = element("span", `skill ${className}`, skill);
  const match = cv && findSkill(cv, skill);
  if (match && match.isOtherName) tag.append(element("small", "", ` you wrote "${match.words}"`));
  return tag;
}

function jobRow(result, cv, isOpen) {
  const row = element("details", "job");
  row.open = isOpen;
  const summary = element("summary");
  const bar = element("span", "bar");
  const fill = element("span");
  fill.style.width = `${result.percent}%`;
  bar.append(fill);
  summary.append(element("span", "", result.title), element("span", "", `${result.percent}%`), bar);
  row.append(summary);
  for (const [title, skills, className] of [["Missing", result.missing, "missing"], ["In your CV", result.found, "found"]]) {
    if (skills.length === 0) continue;
    const group = element("div");
    addFolded(group, skills.map((skill) => skillTag(skill, className, className === "found" && cv)));
    row.append(element("h3", "", `${title} (${skills.length})`), group);
  }
  return row;
}

function skillsPanel(scored, hasUnknownAdvert, cv) {
  const panel = element("div");
  if (hasUnknownAdvert) panel.append(element("p", "guide", "We didn't spot any skills we know in that advert."));
  if (scored.length > 0) {
    panel.append(element("p", "guide", scored.some((result) => result.softwareOnly)
      ? "A guide only. Some of these lists only cover software, so check the advert too."
      : "A guide only, so check the advert too."));
    panel.append(...scored.map((result, index) => jobRow(result, cv, index === 0)));
  }
  return panel;
}

function basicsPanel(checks) {
  const panel = element("div");
  const failed = checks.filter((check) => !check.passed);
  const passed = checks.filter((check) => check.passed);
  panel.append(element("p", "guide", failed.length ? "What employers expect on any CV." : "Your CV has all the basics."));
  const list = element("ul", "rows");
  list.append(...failed.map((check) => {
    const row = element("li", "phrase");
    row.append(element("strong", "", check.name), element("div", "", check.fix));
    return row;
  }));
  panel.append(list);
  if (passed.length > 0) {
    const group = element("div");
    group.append(...passed.map((check) => element("span", "skill found", check.name)));
    panel.append(element("h3", "", `Already there (${passed.length})`), group);
  }
  return panel;
}

function phrasesPanel(groups) {
  const panel = element("div");
  panel.append(element("p", "guide", groups.length ? "Swap these for real examples." : "No vague phrases found."));
  const list = element("ul", "rows");
  list.append(...groups.map((group) => {
    const row = element("li", "phrase");
    const words = element("div");
    words.append(element("span", "vague", group.found[0]));
    if (group.found.length > 1) {
      const more = element("small", "", `  and ${group.found.length - 1} more like it`);
      more.title = group.found.slice(1).join(", ");
      words.append(more);
    }
    row.append(words, element("div", "", group.advice));
    return row;
  }));
  panel.append(list);
  return panel;
}

function numbersPanel(bullets) {
  const panel = element("div");
  let guide = "Could you add a true number to any of these?";
  if (bullets.all.length === 0) guide = "We couldn't find any bullet points to check.";
  else if (bullets.without.length === 0) guide = "Every bullet point has a number.";
  const list = element("ul", "rows");
  panel.append(element("p", "guide", guide), list);
  addFolded(list, bullets.without.map((bullet) => element("li", "", bullet)));
  return panel;
}

// Each card shows one number. Clicking it enlarges it, and clicking again shrinks it.
function showCards(cards) {
  const results = document.getElementById("results");
  const update = () => {
    results.classList.toggle("stacked", openCard !== null);
    for (const card of cards) {
      card.button.setAttribute("aria-expanded", String(card.name === openCard));
      card.panel.hidden = card.name !== openCard;
    }
  };
  results.replaceChildren(...cards.map((card) => {
    const sheet = element("section", "sheet card");
    const heading = element("h2");
    card.button = element("button");
    card.button.type = "button";
    card.button.setAttribute("aria-controls", `panel-${card.name}`);
    const number = element("span", card.percent === undefined ? "number" : "number dial", card.number);
    if (card.percent !== undefined) number.style.setProperty("--percent", `${card.percent}%`);
    card.button.append(number, element("span", "label", card.label));
    card.button.addEventListener("click", () => {
      openCard = openCard === card.name ? null : card.name;
      update();
    });
    card.panel.id = `panel-${card.name}`;
    heading.append(card.button);
    sheet.append(heading, card.panel);
    return sheet;
  }));
  update();
  results.hidden = false;
}

// Plays the scan, then lights up one line of the drawing for every 10%.
function updateScanner(percent) {
  const scanner = document.getElementById("scanner");
  scanner.classList.remove("scanning");
  scanner.querySelectorAll(".row").forEach((row, index) => {
    row.style.transitionDelay = `${0.45 + index * 0.07}s`;   // in time with the beam
    row.classList.toggle("lit", index < Math.round(percent / 10));
  });
  if (percent > 0) {
    scanner.getBoundingClientRect();   // makes the browser notice the class was removed, so the scan replays
    scanner.classList.add("scanning");
  }
}

function showPicked() {
  document.getElementById("picked").replaceChildren(...pickedTitles.map((title) => {
    const button = element("button", "", `${title} ×`);
    button.type = "button";
    button.setAttribute("aria-label", `Remove ${title}`);
    button.addEventListener("click", () => {
      pickedTitles.splice(pickedTitles.indexOf(title), 1);
      showPicked();
      checkCv();
      document.getElementById("job-search").focus();
    });
    return button;
  }));
}

// Runs by itself whenever the CV or the job changes.
async function checkCv() {
  const jobs = await loadJobs();
  const cv = document.getElementById("cv").value.trim();
  const advert = document.getElementById("job").value.trim();
  const chosen = pickedTitles.map((title) => findJob(title, jobs)).filter(Boolean);
  if (advert) chosen.push({ title: "Your advert", skills: SKILLS.filter((skill) => mentions(advert, skill)) });
  if (!cv) {
    document.getElementById("results").hidden = true;
    updateScanner(0);
    return;
  }
  // Best match first.
  const scored = chosen.filter((job) => job.skills.length > 0).map((job) => scoreJob(job, cv)).sort((a, b) => b.percent - a.percent);
  const best = scored[0];
  const phrases = findPhrases(cv);
  const bullets = checkBullets(cv);
  const basics = checkBasics(cv);
  const passed = basics.filter((check) => check.passed).length;
  const basicsPercent = Math.round((passed / basics.length) * 100);
  updateScanner(chosen.length ? (best ? best.percent : 0) : basicsPercent);
  const cards = [
    { name: "skills", number: best ? `${best.percent}%` : "?", label: best ? `match for ${best.title}` : "match", percent: best ? best.percent : 0,
      panel: skillsPanel(scored, scored.length < chosen.length, cv) },
    { name: "basics", number: `${passed}/${basics.length}`, label: "CV basics", percent: basicsPercent, panel: basicsPanel(basics) },
    { name: "phrases", number: String(phrases.length), label: phrases.length === 1 ? "vague phrase" : "vague phrases", panel: phrasesPanel(phrases) },
    { name: "numbers", number: String(bullets.without.length), label: `bullet point${bullets.without.length === 1 ? "" : "s"} without a number`, panel: numbersPanel(bullets) },
  ];
  // Without a job there's nothing to match, but the other checks still work.
  showCards(chosen.length ? cards : cards.slice(1));
}

let typingTimer;
for (const id of ["cv", "job"]) {
  document.getElementById(id).addEventListener("input", () => {
    clearTimeout(typingTimer);
    typingTimer = setTimeout(checkCv, 400);   // wait for a pause in typing
  });
}

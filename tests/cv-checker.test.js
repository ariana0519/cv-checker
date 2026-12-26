// Run with: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// The page's scripts expect a browser, so this gives them a stand-in page to attach to.
const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const page = vm.createContext({ document: { getElementById: () => ({ addEventListener() {} }) }, console, setTimeout, clearTimeout,
  fetch: async () => ({ ok: true, json: async () => JSON.parse(read("jobs.json")) }) });
for (const file of ["names.js", "phrases.js", "bullets.js", "basics.js", "app.js", "search.js"]) vm.runInContext(read(file), page, { filename: file });
const { mentions, findSkill, scoreJob, findJob, findPhrases, checkBullets, checkBasics, whyNotCv, searchJobs, loadJobs } = page;

let jobs;
test.before(async () => { jobs = await loadJobs(); });
const list = (value) => JSON.parse(JSON.stringify(value));   // plain copies, so they can be compared

test("US1: finds a skill whatever its capital letters", () => {
  assert.ok(mentions("Used PYTHON and sql", "Python"));
  assert.ok(mentions("Used PYTHON and sql", "SQL"));
});

test("US1: only matches whole words", () => {
  assert.ok(!mentions("JavaScript", "Java"));
  assert.ok(!mentions("telecommunications", "Communication"));
});

test("US1: finds skills with symbols in the name", () => {
  for (const skill of ["C++", "C#", "Security+", "MITRE ATT&CK"]) assert.ok(mentions(`Used ${skill} daily`, skill), skill);
});

test("US1: ordinary words aren't counted as skills", () => {
  assert.ok(!mentions("the rest of the team", "REST"));
  assert.ok(!mentions("I excel at sales", "Excel"));
  assert.ok(!mentions("worked in R&D", "R"));
});

test("US4: knows a job title with junior or graduate in front", () => {
  assert.equal(findJob("Junior Business Analyst", jobs).title, "Business Analyst");
  assert.equal(findJob("nasa consultant", jobs), null);
});

test("US5: the score is the share of the job's skills in the CV", () => {
  const result = scoreJob({ title: "Test", skills: ["Python", "SQL", "Docker", "Excel", "SQL"] }, "Python and SQL");
  assert.equal(result.percent, 50);
  assert.deepEqual(list(result.missing), ["Docker", "Excel"]);
});

test("US6: recognises different names for the same skill", () => {
  assert.ok(mentions("Built with Postgres", "PostgreSQL"));
  assert.ok(mentions("Used Microsoft 365", "Microsoft Office"));
  assert.deepEqual(list(findSkill("I worked in a team", "Teamwork")), { words: "in a team", isOtherName: true });
});

test("US7: finds vague phrases, even across two lines", () => {
  const found = findPhrases("A hard-working person with strong\ncommunication skills");
  assert.deepEqual(list(found.flatMap((group) => group.found)), ["hard-working", "strong communication"]);
  assert.equal(findPhrases("Built an API used by 40 students").length, 0);
});

test("US8: lists bullet points without a number", () => {
  const cv = "- Served 40 customers a day at the till\n- Helped customers choose their new glasses";
  assert.deepEqual(list(checkBullets(cv).without), ["Helped customers choose their new glasses"]);
});

test("US8: years, versions and lists of skills don't count", () => {
  const cv = "- Updated the shop website using Python 3 in 2019\n- Python, Java, SQL, HTML, CSS";
  const bullets = checkBullets(cv);
  assert.equal(bullets.all.length, 1);
  assert.equal(bullets.without.length, 1);
});

test("US8: joins a bullet point that a PDF split over two lines", () => {
  const cv = "\uF0B7 Learned how to approach clients and how to deal with any\nproblems they had with their glasses";
  assert.equal(checkBullets(cv).all[0], "Learned how to approach clients and how to deal with any problems they had with their glasses");
});

test("US11: suggests jobs from part of a title", () => {
  const first = (query) => searchJobs(query, jobs)[0].title;
  assert.equal(first("soc"), "SOC Analyst");
  assert.equal(first("soft eng"), "Software Engineer");
  assert.equal(searchJobs("zzzq", jobs).length, 0);
});

test("US11: the jobs file is complete", () => {
  assert.ok(jobs.size > 30000);
  assert.ok(jobs.get("data analyst").skills.includes("SQL"));
  assert.ok([...jobs.keys()].every((title) => findJob(title, jobs).skills.length > 0));
});

test("US13: checks the basics of a CV", () => {
  const cv = "Alex Example\nalex@example.com 07700 900123\nWORK EXPERIENCE\nShop, 2019 - 2021";
  const passed = checkBasics(cv).filter((check) => check.passed).map((check) => check.name);
  assert.deepEqual(list(passed), ["Email", "Phone number", "Experience section", "Dates", "No private details"]);
});

test("US14: shop jobs ask for shop skills, not software", () => {
  assert.equal(searchJobs("sales ass", jobs)[0].title, "Sales Assistant");
  const { skills } = findJob("Sales Assistant", jobs);
  assert.ok(skills.includes("Till work"));
  assert.ok(!skills.includes("Excel"));
  assert.ok(mentions("Served customers and took payments", "Cash handling"));
});

test("US15: spots files that aren't CVs", () => {
  const cv = "Alex Example\nalex@example.com\nEXPERIENCE\nShop, 2019 - 2021\nEDUCATION\nBrook College";
  assert.equal(whyNotCv(cv), null);
  assert.equal(whyNotCv("INVOICE 204\nWeb design, 3 hours\nTotal due: £90"), "doesn't look like a CV.");
  assert.equal(whyNotCv("We are looking for a barista. The successful candidate has experience."), "looks like a job advert, not a CV.");
});

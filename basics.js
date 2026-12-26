// The checks most CV checkers do, whatever the job is. Each one passes or gives a fix.
const MIN_CV_WORDS = 250;
const MAX_CV_WORDS = 1000;   // about two pages, which is usual in the UK

// Looks for a short line such as "WORK EXPERIENCE" or "Key skills:".
function hasSection(cv, names) {
  const heading = new RegExp(`^(?:[\\w&/]+ ){0,3}(?:${names})(?: [\\w&/]+){0,3}\\s*(?::.*)?$`, "i");
  return cv.split("\n").some((line) => /^[A-Z]/.test(line.trim()) && heading.test(line.trim()));
}

function checkBasics(cv) {
  const words = cv.split(/\s+/).filter(Boolean).length;
  const years = new Set(cv.match(/\b(?:19|20)\d{2}\b/g) || []);
  return [
    { name: "Email", passed: /[\w.+-]+@[\w-]+\.[\w.]+/.test(cv), fix: "Add your email address." },
    { name: "Phone number", passed: /(?:\+\d{1,3}|\b0)[\d\s()-]{8,14}\d/.test(cv), fix: "Add a phone number." },
    { name: "LinkedIn or GitHub", passed: /linkedin|github\.(?:com|io)/i.test(cv), fix: "Add a link to your LinkedIn or GitHub." },
    { name: "Experience section", passed: hasSection(cv, "experience|employment|work history|career history"), fix: "Add a heading called Experience." },
    { name: "Education section", passed: hasSection(cv, "education|qualifications|academic background"), fix: "Add a heading called Education." },
    { name: "Skills section", passed: hasSection(cv, "skills"), fix: "Add a heading called Skills." },
    { name: "Dates", passed: years.size >= 2, fix: "Add dates to your jobs and education." },
    { name: "Bullet points", passed: getBullets(cv).length >= 3, fix: "Use bullet points for what you did." },
    { name: "Length", passed: words >= MIN_CV_WORDS && words <= MAX_CV_WORDS,
      fix: words < MIN_CV_WORDS ? `It's short, at ${words} words. Add more detail.` : `It's long, at ${words} words. Aim for two pages.` },
    { name: "No private details", passed: !/date of birth|\bd\.?o\.?b\b|marital status|national insurance/i.test(cv), fix: "Take out your date of birth and other private details." },
  ];
}

const ADVERT_PHRASES = ["we are looking for", "we're looking for", "successful candidate", "apply now", "you will be", "about the role", "what we offer", "closing date"];

// Returns the reason a file doesn't look like a CV, or null if it does.
function whyNotCv(text) {
  const lower = text.toLowerCase();
  if (ADVERT_PHRASES.filter((phrase) => lower.includes(phrase)).length >= 2) return "looks like a job advert, not a CV.";
  const passed = new Set(checkBasics(text).filter((check) => check.passed).map((check) => check.name));
  const sections = ["Experience section", "Education section", "Skills section"].filter((name) => passed.has(name)).length;
  const hasContact = ["Email", "Phone number", "LinkedIn or GitHub"].some((name) => passed.has(name));
  return sections >= 2 || (sections === 1 && hasContact) ? null : "doesn't look like a CV.";
}

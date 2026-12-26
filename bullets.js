// Finds bullet points that don't include a number.
// The \uE000-\uF8FF range covers the hidden symbols that Word uses for bullets in PDFs.
const BULLET = /^\s*(?:[-–•●○▪■◦‣∙·*➢\uE000-\uF8FF]\s*|o\s+)/;
const NUMBER_WORDS = /\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|dozens?|hundreds?|thousands?|millions?|half|halved|doubled|tripled|twice|daily|weekly|monthly)\b/i;
const MIN_WORDS = 5;         // shorter bullets are usually skills, not things you did
const WRAPPED_LENGTH = 50;   // a line this long that doesn't end a sentence probably carries on

// PDFs split long bullets over several lines, so this joins them back together.
function getBullets(cv) {
  const bullets = [];
  let current = null;
  let lastLine = "";
  for (const line of cv.split("\n").map((text) => text.trim())) {
    const isHeading = line === line.toUpperCase() && /[A-Z]/.test(line);
    if (BULLET.test(line)) {
      current = bullets.push(line.replace(BULLET, "")) - 1;
    } else if (current !== null && line && !isHeading
      && (!bullets[current] || /^[a-z(&]/.test(line) || (lastLine.length >= WRAPPED_LENGTH && !/[.!?]$/.test(lastLine)))) {
      bullets[current] = `${bullets[current]} ${line}`.trim();
    } else if (line) {
      current = null;
    }
    if (line) lastLine = line;
  }
  return bullets;
}

function hasNumber(bullet) {
  const text = bullet
    .replace(/\b(19|20)\d{2}\b/g, "")                                         // years
    .replace(/\b(Python|Java|Microsoft|Office|Windows|Web|HTML|CSS) \d[\d.]*/gi, "");   // versions
  return /(?<![A-Za-z\d])\d/.test(text) || NUMBER_WORDS.test(text);
}

// "Python, Java, SQL, Git" is a list of skills, so it doesn't need a number.
function isSkillList(bullet) {
  const parts = bullet.split(/[,:;|]/);
  return parts.length >= 4 && bullet.split(/\s+/).length / parts.length <= 2.5;
}

function showBullets(cv) {
  const bullets = getBullets(cv).filter((bullet) => bullet.split(/\s+/).length >= MIN_WORDS && !isSkillList(bullet));
  const without = bullets.filter((bullet) => !hasNumber(bullet));
  const section = document.createElement("section");
  section.className = "job";
  const heading = document.createElement("h2");
  heading.textContent = `Bullet points without a number (${without.length} of ${bullets.length})`;
  const advice = document.createElement("p");
  section.append(heading, advice);
  if (bullets.length === 0) {
    heading.textContent = "Bullet points";
    advice.textContent = "We couldn't find any bullet points to check. Start each one with a dash or a dot.";
  } else if (without.length === 0) {
    advice.textContent = "Every bullet point has a number. Nice work.";
  } else {
    advice.textContent = "Numbers show the size of what you did: how many, how often or how long. Only add ones that are true. Not every bullet needs one.";
    const list = document.createElement("ul");
    list.className = "bullets";
    list.append(...without.map((bullet) => {
      const item = document.createElement("li");
      item.textContent = bullet;
      return item;
    }));
    section.append(list);
  }
  document.getElementById("results").append(section);
}

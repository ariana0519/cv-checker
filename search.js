// Job search. The whole list is downloaded once and searched here, so what you type stays on this page.
const MAX_SUGGESTIONS = 8;
let jobsRequest;

// Returns a Map of lower case title -> { title, skills }. It's empty if the list can't be loaded.
function loadJobs() {
  jobsRequest ??= fetch("jobs.json?v=6")
    .then((response) => {
      if (!response.ok) throw new Error(`jobs.json returned ${response.status}`);
      return response.json();
    })
    .then((data) => new Map(data.jobs.map(([title, list]) => [title.toLowerCase(), { title, skills: data.skillLists[list] }])))
    .catch((error) => {
      console.error(error);
      jobsRequest = undefined;   // try again next time
      return new Map();
    });
  return jobsRequest;
}

// Every word typed has to start a word in the title, so "soft eng" finds "Software Engineer".
function searchJobs(query, jobs) {
  const text = query.toLowerCase().trim().replace(/\s+/g, " ");
  const words = text.split(" ");
  const matches = [];
  for (const [key, job] of jobs) {
    const titleWords = key.split(/[\s/-]+/);
    if (key.startsWith(text) || words.every((word) => titleWords.some((titleWord) => titleWord.startsWith(word)))) {
      // Exact title first, then whole words ("SOC Analyst" before "Sock Liner").
      const rank = key === text ? 0 : key.startsWith(`${text} `) ? 1 : key.startsWith(text) ? 2 : 3;
      matches.push({ job, rank });
    }
  }
  matches.sort((a, b) => a.rank - b.rank || a.job.title.length - b.job.title.length);
  return matches.slice(0, MAX_SUGGESTIONS).map((match) => match.job);
}

const searchBox = document.getElementById("job-search");
const suggestions = document.getElementById("suggestions");
const searchStatus = document.getElementById("search-status");
let active = -1;

function closeSuggestions() {
  suggestions.replaceChildren();
  suggestions.hidden = true;
  searchBox.setAttribute("aria-expanded", "false");
  searchBox.removeAttribute("aria-activedescendant");
  active = -1;
}

function highlight(index) {
  const options = [...suggestions.children];
  active = (index + options.length) % options.length;
  options.forEach((option, i) => option.setAttribute("aria-selected", String(i === active)));
  options[active].scrollIntoView({ block: "nearest" });
  searchBox.setAttribute("aria-activedescendant", options[active].id);
}

async function choose(title) {
  const jobs = await loadJobs();
  const box = document.getElementById("job");
  const current = box.value.split(/[,\n]+/).map((text) => text.trim()).filter(Boolean);
  // Add to a list of titles, but replace a pasted advert.
  const isList = current.every((text) => findJob(text, jobs) && text.split(/\s+/).length <= TITLE_MAX_WORDS);
  const others = isList ? current.filter((text) => text.toLowerCase() !== title.toLowerCase()) : [];
  box.value = [...others, title].join(", ");
  searchBox.value = "";
  searchStatus.textContent = `Added ${title}`;
  closeSuggestions();
  if (document.getElementById("cv").value.trim()) document.getElementById("check").click();
}

searchBox.addEventListener("focus", loadJobs);
searchBox.addEventListener("input", async () => {
  const query = searchBox.value;
  searchStatus.textContent = "";
  if (query.trim().length < 2) {
    closeSuggestions();
    return;
  }
  const jobs = await loadJobs();
  if (query !== searchBox.value) return;   // they kept typing while the list loaded
  closeSuggestions();
  if (jobs.size === 0) {
    searchStatus.textContent = "The job list couldn't load. Refresh the page, or paste an advert.";
    return;
  }
  const found = searchJobs(query, jobs);
  if (found.length === 0) {
    searchStatus.textContent = "No jobs match. Try fewer words, or paste the advert.";
    return;
  }
  suggestions.append(...found.map((job, index) => {
    const option = document.createElement("li");
    option.id = `suggestion-${index}`;
    option.setAttribute("role", "option");
    option.setAttribute("aria-selected", "false");
    option.textContent = job.title;
    option.addEventListener("mousedown", (event) => {
      event.preventDefault();   // keeps the cursor in the search box
      choose(job.title);
    });
    return option;
  }));
  suggestions.hidden = false;
  searchBox.setAttribute("aria-expanded", "true");
});

searchBox.addEventListener("keydown", (event) => {
  if (suggestions.hidden) return;
  if (event.key === "ArrowDown") highlight(active + 1);
  else if (event.key === "ArrowUp") highlight(active < 0 ? -1 : active - 1);
  else if (event.key === "Enter") choose(suggestions.children[Math.max(active, 0)].textContent);
  else if (event.key === "Escape") closeSuggestions();
  else return;
  event.preventDefault();
});
searchBox.addEventListener("blur", closeSuggestions);

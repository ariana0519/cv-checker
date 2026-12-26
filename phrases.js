// Phrases that could be on anyone's CV, with advice on what to write instead.
const VAGUE_PHRASES = [
  { phrases: ["Hard working", "Hardworking", "Dedicated and committed", "Dedicated individual", "Committed individual", "Motivated individual", "Self motivated", "Highly motivated", "Passionate"],
    advice: "Show it instead. Name something you finished and what it led to." },
  { phrases: ["Thrives on learning", "Thrive on learning", "Learning new skills", "Fast learner", "Quick learner", "Keen to learn", "Willing to learn", "Eager to learn"],
    advice: "Name something you taught yourself and what you made with it." },
  { phrases: ["Embracing challenges", "Embrace challenges", "Enjoy a challenge", "Works well under pressure", "Work well under pressure"],
    advice: "Describe one real problem or deadline and how you dealt with it." },
  { phrases: ["Team player", "People person", "Work effectively in a team", "Work well in a team", "Work well with others"],
    advice: "Say what the team was, what your part was and what you made together." },
  { phrases: ["Strong communication", "Good communication", "Excellent communication", "Great communication"],
    advice: "Say who you explained something to and why, such as customers or a project group." },
  { phrases: ["Attention to detail", "Detail oriented", "Perfectionist"],
    advice: "Give an example of a mistake you caught or a check you did." },
  { phrases: ["Think outside the box", "Go getter", "Results driven", "Hit the ground running", "Proactive individual", "Dynamic individual"],
    advice: "Cut it, or swap it for one result you're proud of." },
  { phrases: ["Eager to contribute", "Contribute positively", "Gain valuable experience", "Develop professionally", "Ideal opportunity", "Career growth"],
    advice: "This says what you'd get from the job. Say what you'd bring to it." },
  { phrases: ["Responsible for", "Duties included", "Helped with", "Learned how to", "Learnt how to"],
    advice: "Start with what you did, using a verb such as built, tested, sold or organised." },
];

function showPhrases(cv) {
  const groups = VAGUE_PHRASES
    .map((group) => ({ found: group.phrases.map((phrase) => findName(cv, phrase)).filter(Boolean), advice: group.advice }))
    .filter((group) => group.found.length > 0);
  if (groups.length === 0) return;

  const section = document.createElement("section");
  section.className = "job";
  const heading = document.createElement("h2");
  heading.textContent = `Vague phrases in your CV (${groups.flatMap((group) => group.found).length})`;
  const intro = document.createElement("p");
  intro.textContent = "These could be on anyone's CV. A real example is more convincing.";
  const list = document.createElement("ul");
  list.className = "phrases";
  list.append(...groups.map((group) => {
    const item = document.createElement("li");
    const words = document.createElement("div");
    words.append(...group.found.map((phrase) => {
      const mark = document.createElement("span");
      mark.className = "vague";
      mark.textContent = phrase;
      return mark;
    }));
    item.append(words, group.advice);
    return item;
  }));
  section.append(heading, intro, list);
  document.getElementById("results").append(section);
}

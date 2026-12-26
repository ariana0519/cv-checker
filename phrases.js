// Phrases that could be on anyone's CV, with advice on what to write instead.
const VAGUE_PHRASES = [
  { phrases: ["Hard working", "Hardworking", "Dedicated and committed", "Dedicated individual", "Committed individual", "Motivated individual", "Self motivated", "Highly motivated", "Passionate"],
    advice: "Name something you finished." },
  { phrases: ["Thrives on learning", "Thrive on learning", "Learning new skills", "Fast learner", "Quick learner", "Keen to learn", "Willing to learn", "Eager to learn"],
    advice: "Name something you taught yourself." },
  { phrases: ["Embracing challenges", "Embrace challenges", "Enjoy a challenge", "Works well under pressure", "Work well under pressure"],
    advice: "Describe a real problem you solved." },
  { phrases: ["Team player", "People person", "Work effectively in a team", "Work well in a team", "Work well with others"],
    advice: "Say what your part in the team was." },
  { phrases: ["Strong communication", "Good communication", "Excellent communication", "Great communication"],
    advice: "Say who you explained things to." },
  { phrases: ["Attention to detail", "Detail oriented", "Perfectionist"],
    advice: "Describe a mistake you caught." },
  { phrases: ["Think outside the box", "Go getter", "Results driven", "Hit the ground running", "Proactive individual", "Dynamic individual"],
    advice: "Swap it for one real result." },
  { phrases: ["Eager to contribute", "Contribute positively", "Gain valuable experience", "Develop professionally", "Ideal opportunity", "Career growth"],
    advice: "Say what you'd bring, not what you'd get." },
  { phrases: ["Responsible for", "Duties included", "Helped with", "Learned how to", "Learnt how to"],
    advice: "Start with a verb, like built or sold." },
];

// Returns one entry for each kind of vague phrase in the CV.
function findPhrases(cv) {
  return VAGUE_PHRASES
    .map((group) => ({ found: group.phrases.map((phrase) => findName(cv, phrase)).filter(Boolean), advice: group.advice }))
    .filter((group) => group.found.length > 0);
}

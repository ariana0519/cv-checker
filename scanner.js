// Shows the CV in the scanner and marks it up: matching skills in yellow, vague phrases underlined in red.
const SECONDS_PER_PAGE = 1.4;
const MAX_PAGES_SHOWN = 6;
const bed = document.getElementById("bed");
const pages = document.getElementById("page");
let original = null;      // the last file opened: { name, text, papers }
let latestScan = 0;

function findMarks(text, skills) {
  const findAll = (names, className) => names.flatMap((name) => [...text.matchAll(namePattern(name, "g"))]
    .map((match) => ({ start: match.index, end: match.index + match[0].length, className })));
  const all = [
    ...findAll(skills.flatMap((skill) => [skill, ...(OTHER_NAMES[skill] || [])]), "hit"),
    ...findAll(VAGUE_PHRASES.flatMap((group) => group.phrases), "weak"),
  ].sort((a, b) => a.start - b.start || b.end - a.end);
  let last = 0;
  return all.filter((mark) => {
    if (mark.start < last) return false;   // overlaps the one before
    last = mark.end;
    return true;
  });
}

// A paper is a page to show, with a function that marks it.
// This one is for Word files and pasted text.
function textPaper(content) {
  const node = element("div", "paper typed");
  const mark = (skills) => {
    node.replaceChildren(content.cloneNode(true));
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    const texts = [];
    while (walker.nextNode()) texts.push(walker.currentNode);
    for (const textNode of texts) {
      const text = textNode.data;
      const parts = [];
      let position = 0;
      for (const found of findMarks(text, skills)) {
        parts.push(text.slice(position, found.start), element("mark", found.className, text.slice(found.start, found.end)));
        position = found.end;
      }
      if (parts.length > 0) textNode.replaceWith(...parts, text.slice(position));
    }
  };
  return { node, mark };
}

// This one is a picture of a real PDF page, with the marks laid on top.
async function pdfPaper(page, { items, styles }) {
  const node = element("div", "paper");
  const canvas = element("canvas");
  const size = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: 1000 / size.width });
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  await page.render({ canvas, viewport }).promise;
  node.append(canvas);

  // Letters have different widths, so this measures them in the CV's own font.
  const pen = document.createElement("canvas").getContext("2d");
  const widthOf = (item, end) => {
    pen.font = `100px "${item.fontName}", ${styles[item.fontName]?.fontFamily || "sans-serif"}`;
    return (pen.measureText(item.str.slice(0, end)).width / pen.measureText(item.str).width) * item.width;
  };

  const mark = (skills) => {
    node.querySelectorAll("mark").forEach((old) => old.remove());
    let text = "";
    const starts = items.map((item) => {
      const start = text.length;
      text += item.str + (item.hasEOL ? "\n" : "");
      return start;
    });
    for (const found of findMarks(text, skills)) {
      items.forEach((item, index) => {
        const from = Math.max(found.start, starts[index]) - starts[index];
        const to = Math.min(found.end, starts[index] + item.str.length) - starts[index];
        if (from >= to) return;   // this piece of text isn't part of the match
        const [x, y] = size.convertToViewportPoint(item.transform[4], item.transform[5]);
        const height = Math.hypot(item.transform[2], item.transform[3]);
        const [left, right] = [widthOf(item, from), widthOf(item, to)];
        const box = element("mark", found.className);
        box.style.left = `${((x + left) / size.width) * 100}%`;
        box.style.width = `${((right - left) / size.width) * 100}%`;
        box.style.top = `${((y - height * 0.85) / size.height) * 100}%`;
        box.style.height = `${((height * 1.15) / size.height) * 100}%`;
        node.append(box);
      });
    }
  };
  return { node, mark };
}

function clearScanner() {
  latestScan++;
  bed.classList.remove("loaded");
  pages.replaceChildren();
  document.getElementById("file-status").textContent = "PDF or Word. It stays on your device.";
}

// Runs the laser down every page. Returns false if another scan started before it finished.
async function scanCv(cv, skills) {
  const scan = ++latestScan;
  const status = document.getElementById("file-status");
  const laser = bed.querySelector(".laser");
  const isOriginal = original !== null && original.text === cv;
  const papers = isOriginal && original.papers ? original.papers
    : [textPaper(document.createTextNode(cv.replace(/[\uE000-\uF8FF]/g, "•")))];

  papers.forEach((paper) => paper.mark(skills));
  pages.replaceChildren(...papers.map((paper) => paper.node));
  bed.classList.add("loaded");
  pages.scrollTop = 0;

  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const top = pages.getBoundingClientRect().top;
    for (const mark of pages.querySelectorAll("mark")) {
      // Each mark appears as the laser reaches it.
      const delay = ((mark.getBoundingClientRect().top - top) / pages.clientHeight) * SECONDS_PER_PAGE;
      mark.animate({ opacity: [0, 1] }, { delay: delay * 1000, duration: 150, fill: "backwards" });
    }
    const screens = Math.max(1, Math.ceil(pages.scrollHeight / pages.clientHeight - 0.1));
    for (let screen = 0; screen < screens; screen++) {
      status.textContent = screens === 1 ? "Scanning..." : `Scanning ${screen + 1} of ${screens}...`;
      pages.scrollTop = screen * pages.clientHeight;
      await laser.animate({ top: ["0%", "100%"] }, { duration: SECONDS_PER_PAGE * 1000 }).finished;
      if (scan !== latestScan) return false;
    }
    pages.scrollTo({ top: 0, behavior: "smooth" });
  }
  status.textContent = isOriginal ? `${original.name} scanned.` : "Scanned.";
  return true;
}

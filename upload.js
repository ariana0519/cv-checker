// Reads a CV file in the browser and puts its text in the CV box. The file is never sent anywhere.
const MAX_FILE_MB = 10;
const cvBox = document.getElementById("cv");
const filePicker = document.getElementById("cv-file");
const fileStatus = document.getElementById("file-status");

async function readPdf(file) {
  const pdfjs = await import("./lib/pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "lib/pdf.worker.min.mjs";
  const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  let text = "";
  const papers = [];
  for (let number = 1; number <= pdf.numPages; number++) {
    const page = await pdf.getPage(number);
    const content = await page.getTextContent();
    text += content.items.map((item) => item.str + (item.hasEOL ? "\n" : "")).join("") + "\n";
    if (number <= MAX_PAGES_SHOWN) papers.push(await pdfPaper(page, content));
  }
  return { text, papers };
}

async function readWord(file) {
  // Plain text would lose the bullet points, so this reads the HTML version and adds a dash to each one.
  const result = await mammoth.convertToHtml({ arrayBuffer: await file.arrayBuffer() });
  const page = new DOMParser().parseFromString(result.value, "text/html");
  // The copy to show in the scanner keeps the headings, bold and bullets, and nothing else.
  const content = document.createDocumentFragment();
  content.append(...document.importNode(page.body, true).childNodes);
  content.querySelectorAll("img, script, style").forEach((extra) => extra.remove());
  content.querySelectorAll("*").forEach((node) => [...node.attributes].forEach((attribute) => node.removeAttribute(attribute.name)));

  page.querySelectorAll("br").forEach((lineBreak) => lineBreak.replaceWith("\n"));
  const text = [...page.querySelectorAll("h1, h2, h3, h4, h5, h6, p, li")].map((block) => {
    const isBullet = block.tagName === "LI";
    const copy = block.cloneNode(true);
    copy.querySelectorAll("ul, ol, p").forEach((inner) => inner.remove());   // these get their own line
    const text = copy.textContent.trim();
    return isBullet && text ? `- ${text}` : text;
  }).filter(Boolean).join("\n");
  return { text, papers: [textPaper(content)] };
}

const READERS = { pdf: readPdf, docx: readWord, txt: async (file) => ({ text: await file.text() }) };

async function loadFile(file) {
  if (!file) return;
  const read = READERS[file.name.split(".").pop().toLowerCase()];
  if (!read) {
    fileStatus.textContent = "That file type won't work. Use a PDF, a Word file (.docx) or a text file.";
    return;
  }
  if (file.size > MAX_FILE_MB * 1024 * 1024) {
    fileStatus.textContent = `That file is too big. The limit is ${MAX_FILE_MB} MB.`;
    return;
  }
  fileStatus.textContent = `Reading ${file.name}...`;
  try {
    const result = await read(file);
    const text = result.text.trim();
    if (!text) {
      fileStatus.textContent = "No text was found in that file. It may be a scan or a picture, so try the original document.";
      return;
    }
    cvBox.value = text;
    original = { name: file.name, text, papers: result.papers };
    checkCv();
  } catch (error) {
    console.error(error);
    fileStatus.textContent = "That file couldn't be opened. It may be damaged or have a password.";
  }
}

filePicker.addEventListener("change", () => {
  loadFile(filePicker.files[0]);
  filePicker.value = "";   // so the same file can be chosen again after a change
});

// Dropping a file anywhere on the page works too.
document.addEventListener("dragover", (event) => event.preventDefault());
document.addEventListener("drop", (event) => {
  if (event.dataTransfer.files.length === 0) return;
  event.preventDefault();
  loadFile(event.dataTransfer.files[0]);
});

# CV Checker

[![Tests](https://github.com/ariana0519/cv-checker/actions/workflows/tests.yml/badge.svg)](https://github.com/ariana0519/cv-checker/actions/workflows/tests.yml)

**[Try it here](https://scan-my-cv.netlify.app)**

Upload a CV and watch it get scanned. It shows what to fix and, if you pick a job, which skills are missing. The CV is read in the browser and never leaves the device.

![A scanned CV with matching skills in yellow and vague phrases in red, next to the results](docs/screenshot.png)

## What it does

- **Reads PDF and Word files**, or text you paste in
- **Scans your real CV** and marks matching skills in yellow and vague phrases in red
- **Spots files that aren't CVs**, such as an invoice or a job advert
- **Checks 10 CV basics**, such as contact details, sections, dates and length
- **Searches over 39,000 job titles** and knows the skills each one usually asks for
- **Covers retail, hospitality, warehouse and front desk jobs** with skills such as till work and stock control
- **Gives a match score** for each job, with the skills you have and the ones you're missing
- **Recognises different names for the same skill**, such as "Postgres" and "PostgreSQL"
- **Points out vague phrases** such as "hard working", with advice on what to write instead
- **Lists bullet points without a number**, so you can add real results

## How I planned it

Each feature has a [user story](docs/user-stories.md) with a priority and a check for when it's done. Several came from using the page. An early version showed every result at once and was overwhelming, so now each result is one line that opens when you click it.

## How it's built

Plain HTML, CSS and JavaScript, with no framework and no server. It's hosted on Netlify, which updates the site on every push to `main`.

| File | What it does |
|---|---|
| `app.js` | Matches skills, works out the score and shows the results |
| `scanner.js` | Shows the CV, runs the scan and marks the words it finds |
| `search.js` | Job search and suggestions |
| `upload.js` | Reads PDF and Word files |
| `names.js` | Other names for the same skill |
| `basics.js` | Checks contact details, sections, dates and length, and whether the file is a CV |
| `phrases.js` and `bullets.js` | The two writing checks |
| `data/build_jobs.py` | Turns the jobs database into `jobs.json` |

Files are read using [PDF.js](https://mozilla.github.io/pdf.js/) and [Mammoth](https://github.com/mwilliamson/mammoth.js).

## Run it

Run `python3 -m http.server 8000` in this folder, then open http://localhost:8000.

The tests need [Node.js](https://nodejs.org) and nothing else: `node --test`. GitHub runs them on every push.

## Limits

- The score counts skills by name. It can't tell how good you are at them, and it isn't how employers decide.
- The job data is from the US and only lists software. I wrote the lists for shop, cafe, warehouse and front desk jobs by hand, so check the advert too.
- It doesn't check spelling.
- A CV that's a scan or a picture can't be read.

## Job data

`jobs.json` is built from the [O*NET 31.1 Database](https://www.onetcenter.org/database.html) by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA), used under the [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) license. O*NET is a trademark of USDOL/ETA. I shortened the skill names, kept the most common skills and added some UK job titles. USDOL/ETA has not approved, endorsed, or tested these changes.

To rebuild it, download the three CSV files named in `data/build_jobs.py` and run `python3 data/build_jobs.py FOLDER`.

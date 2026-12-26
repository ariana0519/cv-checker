# CV Checker

A web page that compares a CV with a job advert and shows which skills are missing. The CV never leaves the browser, so nothing personal is uploaded or stored.

**Work in progress.** I'm building it one feature at a time.

- [x] Compare a CV with a job advert
- [x] [User stories and requirements](docs/user-stories.md)
- [x] Compare a CV with a job title
- [ ] Match score
- [ ] Recognise different names for the same skill, such as "Postgres" and "PostgreSQL"
- [ ] Warn about vague phrases such as "hard working"
- [ ] Check that bullet points include numbers and results
- [x] Upload a PDF or Word file
- [x] Search for any job
- [ ] Automated tests
- [ ] Download the results

## Run it

Run `python3 -m http.server 8000` in this folder, then open http://localhost:8000.

Files are read using [PDF.js](https://mozilla.github.io/pdf.js/) and [Mammoth](https://github.com/mwilliamson/mammoth.js).

## Job data

`jobs.json` holds the job titles and software skills used by the search. It's built from the [O*NET 31.1 Database](https://www.onetcenter.org/database.html) by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA), used under the [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) license. O*NET is a trademark of USDOL/ETA. I shortened the skill names, kept the most common skills and added some UK job titles. USDOL/ETA has not approved, endorsed, or tested these changes.

To rebuild it, download the three CSV files named in `data/build_jobs.py` and run `python3 data/build_jobs.py FOLDER`.

The data is from the US and mostly lists software, so it's a starting point and not a replacement for reading the advert.

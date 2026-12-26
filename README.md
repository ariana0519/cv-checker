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
- [ ] Search for any job
- [ ] Automated tests
- [ ] Download the results

## Run it

Open `index.html` in a browser. There is nothing to install.

Files are read using [PDF.js](https://mozilla.github.io/pdf.js/) and [Mammoth](https://github.com/mwilliamson/mammoth.js).

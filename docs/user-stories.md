# User stories

Who this is for: **job seekers**, especially students and graduates, who want to match their CV to a job advert.

The first stories came from planning. The ones marked "Testing" came from problems I found while using the page myself.

Priority uses MoSCoW: **Must**, **Should** or **Could** have.

| ID | User story | Done when | Priority | Source | Status |
|---|---|---|---|---|---|
| US1 | As a job seeker, I want to compare my CV with a job advert, so that I know which skills to add. | Skills in the advert are split into "in your CV" and "missing" | Must | Planning | Done |
| US2 | As a job seeker, I want my CV to stay private, so that my personal details aren't shared. | Nothing is uploaded or saved | Must | Planning | Done |
| US3 | As a job seeker, I want to be told if I've left a box empty, so that I'm not confused by the result. | The page says the job can be skipped, and results only appear once there is a CV | Must | Testing | Done |
| US4 | As a job seeker, I want to type a job title, so that I can see the skills that role usually needs without finding an advert. | Typing "business analyst" compares my CV with that role's skills | Should | Testing | Done |
| US5 | As a job seeker, I want a match score, so that I can decide which jobs to apply for first. | A percentage is shown, with how it was worked out | Should | Planning | Done |
| US6 | As a job seeker, I want different names for the same skill to match, so that I'm not told I'm missing something I have. | "Postgres" on a CV matches "PostgreSQL" in an advert | Should | Planning | Done |
| US7 | As a job seeker, I want vague phrases pointed out, so that I can replace them with evidence. | Phrases such as "hard working" are listed with a suggestion | Could | Planning | Done |
| US8 | As a job seeker, I want to know which bullet points have no numbers, so that I can show clearer results. | Bullet points without a number are listed | Could | Planning | Done |
| US9 | As a job seeker, I want to open my CV as a PDF, so that I don't have to copy and paste it. | Text from a PDF appears in the CV box | Could | Planning | Done |
| US10 | As a job seeker, I want to choose my CV from Google Drive, so that I don't have to download it first. | A CV picked from Drive appears in the CV box | Could | Testing | Planned |
| US11 | As a job seeker, I want to search for any job, so that I'm not limited to a short list of titles. | Typing part of a job title shows suggestions, and picking one compares my CV with that job's skills | Should | Testing | Done |
| US12 | As a job seeker, I want to see one result at a time, so that I'm not overwhelmed. | Each result starts as one line, and clicking it shows the details | Should | Testing | Done |
| US13 | As a job seeker, I want my CV checked without choosing a job, so that I can fix the basics first. | Uploading a CV shows which of 10 basics are there and how to fix the rest | Should | Testing | Done |
| US14 | As a job seeker, I want to check my CV for retail jobs, so that I'm not limited to office jobs. | Searching for a sales assistant shows shop skills such as till work, not software | Should | Testing | Done |
| US15 | As a job seeker, I want to be told if I upload the wrong file, so that I don't trust a score that means nothing. | Uploading an invoice says it doesn't look like a CV, with the choice to check it anyway | Should | Testing | Done |

## Other requirements

- Works on a phone as well as a laptop
- Can be used with a keyboard only
- Results never rely on colour alone, so they work for colour-blind users

## Not included

- **Writing the CV for you:** the aim is to show what's missing, so that the person decides what is true for them
- **Accounts or saved CVs:** these would mean storing personal data, which goes against US2

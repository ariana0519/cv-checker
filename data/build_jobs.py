"""Turns the O*NET database files into jobs.json, which the page searches.

Usage: python3 data/build_jobs.py FOLDER
FOLDER needs occupation_data.csv, job_titles.csv and software_skills.csv
from https://www.onetcenter.org/database.html
"""
import csv
import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

MAX_SKILLS = 15       # a longer list is hard to act on
MAX_FALLBACK = 6      # used when a job has no "in demand" skills

# O*NET's name -> the name people write on a CV.
SHORT_NAMES = {
    "Structured query language SQL": "SQL", "Oracle Java": "Java", "RESTful API": "REST",
    "Hypertext markup language HTML": "HTML", "Cascading style sheets CSS": "CSS",
    "Extensible markup language XML": "XML", "JavaScript Object Notation JSON": "JSON",
    "Learning management system LMS": "LMS", "Geographic information system GIS systems": "GIS",
    "Warehouse management system WMS": "WMS", "Content management systems CMS": "CMS",
    "Amazon Web Services AWS software": "AWS", "Amazon Web Services AWS CloudFormation": "CloudFormation",
    "Amazon Web Services AWS SageMaker": "SageMaker", "Amazon Elastic Compute Cloud EC2": "EC2",
    "Microsoft Excel": "Excel", "Microsoft Word": "Word", "Microsoft Outlook": "Outlook",
    "Microsoft PowerPoint": "PowerPoint", "Microsoft Power BI": "Power BI", "Microsoft Visio": "Visio",
    "Microsoft SharePoint": "SharePoint", "Microsoft PowerShell": "PowerShell",
    "Microsoft Active Directory": "Active Directory", "Microsoft Azure software": "Azure",
    "Microsoft SQL Server": "SQL Server", "Microsoft Windows": "Windows",
    "Microsoft Windows Server": "Windows Server", "Microsoft .NET Framework": ".NET",
    "Microsoft Visual Basic for Applications VBA": "VBA", "Atlassian JIRA": "Jira",
    "Atlassian Confluence": "Confluence", "Google Angular": "Angular", "Google Android": "Android",
    "Google Workspace software": "Google Workspace", "IBM Terraform": "Terraform", "IBM SPSS Statistics": "SPSS",
    "Splunk Enterprise": "Splunk", "MITRE ATT&CK software": "MITRE ATT&CK", "Firewall software": "Firewalls",
    "Jenkins CI": "Jenkins", "Apache Kafka": "Kafka", "Apache Airflow": "Airflow", "Apache Spark": "Spark",
    "Apache Hadoop": "Hadoop", "The MathWorks MATLAB": "MATLAB", "MathWorks Simulink": "Simulink",
    "ESRI ArcGIS software": "ArcGIS", "Autodesk AutoCAD": "AutoCAD", "Autodesk AutoCAD Civil 3D": "Civil 3D",
    "Autodesk Revit": "Revit", "Dassault Systemes SolidWorks": "SolidWorks", "Trimble SketchUp Pro": "SketchUp",
    "Adobe Photoshop": "Photoshop", "Adobe Illustrator": "Illustrator", "Adobe InDesign": "InDesign",
    "Adobe After Effects": "After Effects", "Adobe Premiere Pro": "Premiere Pro",
    "Adobe Creative Cloud software": "Adobe Creative Cloud", "Intuit QuickBooks": "QuickBooks",
    "SAP ERP": "SAP", "StataCorp Stata": "Stata", "Portswigger BurP Suite": "Burp Suite",
    "Tenable Nessus": "Nessus", "Apple macOS": "macOS", "Apple iOS": "iOS", "Oracle HRIS": "HRIS",
    "Unity Technologies Unity": "Unity", "Unreal Technology Unreal Engine": "Unreal Engine",
    "Google Looker Analytics": "Looker", "Shell script": "Shell scripting",
}
# Too vague to look for, or (like the language C) impossible to tell apart from an exam grade.
SKIP = {"C", "eMASS", "Google", "Facebook", "Operational databases", "Magellan Firmware", "Apple Safari", "Microsoft Edge",
        "Mozilla Firefox", "Business software applications", "Inventory management systems"}

# Titles used in the UK -> the O*NET job to copy.
UK_TITLES = {
    "SOC Analyst": "15-1212.00", "Cyber Security Consultant": "15-1212.00", "GRC Analyst": "15-1212.00",
    "Threat Intelligence Analyst": "15-1212.00", "Penetration Tester": "15-1299.04",
    "IT Support": "15-1232.00", "IT Support Analyst": "15-1232.00", "IT Support Technician": "15-1232.00",
    "Service Desk Analyst": "15-1232.00", "IT Technician": "15-1232.00",
    "IT Consultant": "15-1211.00", "Technology Consultant": "15-1211.00", "IT Business Analyst": "15-1211.00",
    "Technology Analyst": "15-1211.00", "UX Designer": "15-1255.00", "Data Scientist": "15-2051.00",
    "Project Manager": "13-1082.00", "HR Assistant": "43-4161.00", "HR Advisor": "13-1071.00",
    "Solicitor": "23-1011.00", "Trainee Solicitor": "23-1011.00", "Estate Agent": "41-9022.00",
    "GP": "29-1215.00", "Healthcare Assistant": "31-1131.00", "Paralegal": "23-2011.00",
    "Primary School Teacher": "25-2021.00", "Secondary School Teacher": "25-2031.00",
    "Shop Assistant": "41-2031.00", "Sales Assistant": "41-2031.00", "Care Assistant": "31-1122.00",
}


def read(name):
    with open(Path(sys.argv[1]) / name, encoding="utf-8-sig", newline="") as file:
        return list(csv.DictReader(file))


def short_name(name):
    name = SHORT_NAMES.get(name, name)
    if name in SKIP:
        return None
    if name.endswith(" software"):
        name = name[: -len(" software")]
        # "Tax software" is a type of software, not a skill. "Salesforce software" is a product.
        if name not in {"SAP", "Salesforce", "Workday", "Ansible", "Alteryx", "Yardi", "Procore", "Shopify",
                        "Informatica", "Microsoft Office", "Oracle Cloud", "HubSpot", "MEDITECH"}:
            return None
    return name


def split_title(title):
    """'CEO (Chief Executive Officer)' is two titles people might search for."""
    match = re.fullmatch(r"(.+?) \((.+)\)", title)
    return list(match.groups()) if match else [title]


def singular(title):
    last = title.split()[-1]
    if last.endswith("wives"):
        return title[:-3] + "fe"
    if last.endswith("ies"):
        return title[:-3] + "y"
    return title[:-1] if last.endswith("s") and not last.endswith("ss") else title


demand, hot, popular = defaultdict(set), defaultdict(set), Counter()
for row in read("software_skills.csv"):
    skill = short_name(row["Workplace Example"])
    if not skill:
        continue
    if row["In Demand"] == "Y":
        demand[row["O*NET-SOC Code"]].add(skill)
        popular[skill] += 1
    if row["Hot Technology"] == "Y":
        hot[row["O*NET-SOC Code"]].add(skill)

codes, names = defaultdict(set), {}


def add(title, code):
    title = " ".join(title.split())
    if "," not in title and len(title) > 1:      # commas separate titles on the page
        names.setdefault(title.lower(), title)
        codes[title.lower()].add(code)


for row in read("job_titles.csv"):
    for title in split_title(row["Job Title"]) + [row["Short Title"]]:
        add(title, row["O*NET-SOC Code"])
for row in read("occupation_data.csv"):
    if " and " not in row["Title"] and "All Other" not in row["Title"]:
        add(singular(row["Title"]), row["O*NET-SOC Code"])
for title, code in UK_TITLES.items():
    names[title.lower()], codes[title.lower()] = title, {code}


def skills_for(job_codes):
    """The skills most of these occupations share come first, then the most popular ones."""
    for source, limit in ((demand, MAX_SKILLS), (hot, MAX_FALLBACK)):
        votes = Counter(skill for code in job_codes for skill in source[code])
        if len(votes) >= 3:
            return tuple(sorted(votes, key=lambda s: (-votes[s], -popular[s], s))[:limit])
    return ()


lists, jobs = {}, []
for key in sorted(names):
    skills = skills_for(codes[key])
    if skills:
        jobs.append([names[key], lists.setdefault(skills, len(lists))])

output = Path(__file__).resolve().parent.parent / "jobs.json"
output.write_text(json.dumps({"skillLists": list(lists), "jobs": jobs}, separators=(",", ":")), encoding="utf-8")
print(f"{len(jobs):,} job titles saved to jobs.json ({output.stat().st_size / 1e6:.1f} MB)")

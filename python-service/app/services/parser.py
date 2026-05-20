"""
Resume Parser Service
Extracts skills, experience, education from PDF resumes.
"""
import re
from PyPDF2 import PdfReader

try:
    import spacy
    nlp = spacy.load("en_core_web_sm")
    SPACY_AVAILABLE = True
except (ImportError, OSError):
    SPACY_AVAILABLE = False

SKILL_DATABASE = {
    'python','javascript','typescript','java','c++','c#','go','rust','ruby','php',
    'swift','kotlin','scala','r','sql','nosql','graphql','react','angular','vue.js',
    'svelte','next.js','html','css','sass','tailwind','bootstrap','redux','node.js',
    'express.js','django','flask','fastapi','spring boot','.net','laravel','nest.js',
    'postgresql','mysql','mongodb','redis','cassandra','dynamodb','elasticsearch',
    'firebase','aws','azure','gcp','docker','kubernetes','terraform','jenkins',
    'github actions','nginx','linux','ci/cd','microservices','serverless',
    'machine learning','deep learning','nlp','tensorflow','pytorch','pandas','numpy',
    'data science','data analysis','git','github','jira','figma','postman',
    'react native','flutter','ios','android','rest api','oauth','jwt',
    'agile','scrum','leadership','communication','problem solving','teamwork',
    'project management','jest','cypress','selenium','pytest','devops','cloud computing',
    'webpack','vite','docker','kafka','rabbitmq','grpc','websocket',
}

def extract_text_from_pdf(filepath):
    try:
        reader = PdfReader(filepath)
        text = ""
        for page in reader.pages:
            t = page.extract_text()
            if t: text += t + "\n"
        return text.strip()
    except Exception as e:
        return ""

def extract_skills(text):
    text_lower = text.lower()
    found = set()
    for skill in sorted(SKILL_DATABASE, key=len, reverse=True):
        if len(skill.split()) == 1:
            pattern = r'\b' + re.escape(skill) + r'\b'
        else:
            pattern = re.escape(skill)
        if re.search(pattern, text_lower):
            norm = {
                'node.js':'Node.js','react':'React','angular':'Angular','vue.js':'Vue.js',
                'next.js':'Next.js','express.js':'Express.js','nest.js':'Nest.js',
                'mongodb':'MongoDB','postgresql':'PostgreSQL','mysql':'MySQL',
                'graphql':'GraphQL','nosql':'NoSQL','fastapi':'FastAPI',
                'typescript':'TypeScript','javascript':'JavaScript',
                'html':'HTML','css':'CSS','aws':'AWS','gcp':'GCP',
                'ci/cd':'CI/CD','pytorch':'PyTorch','tensorflow':'TensorFlow',
                'rest api':'REST API','devops':'DevOps','spring boot':'Spring Boot',
                'react native':'React Native','github actions':'GitHub Actions',
            }
            found.add(norm.get(skill, skill.title()))
    return sorted(list(found))

def extract_experience(text):
    experiences = []
    date_pattern = r'(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s*)?(?:20\d{2}|19\d{2})\s*[-\u2013\u2014to]+\s*(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s*)?(?:20\d{2}|19\d{2}|[Pp]resent|[Cc]urrent)'
    matches = list(re.finditer(date_pattern, text, re.IGNORECASE))
    for m in matches[:10]:
        start = max(0, m.start() - 200)
        context = text[start:m.start()].strip().split('\n')
        title = context[-1].strip() if context else ''
        end_pos = min(len(text), m.end() + 300)
        desc = text[m.end():end_pos].strip().split('\n')[0]
        if title:
            experiences.append({'title': title[:200], 'dates': m.group(0), 'description': desc[:500]})
    return experiences

def extract_education(text):
    education = []
    degree_patterns = [
        r"(?:Bachelor|B\.?S\.?|B\.?A\.?|B\.?E\.?|B\.?Tech|B\.?Sc)[\w\s.]*",
        r"(?:Master|M\.?S\.?|M\.?A\.?|M\.?Tech|M\.?Sc|MBA)[\w\s.]*",
        r"(?:Ph\.?D\.?|Doctorate)[\w\s.]*",
    ]
    for pattern in degree_patterns:
        for match in re.finditer(pattern, text, re.IGNORECASE):
            year_match = re.search(r'20\d{2}|19\d{2}', text[max(0,match.start()-100):match.end()+100])
            education.append({
                'degree': match.group(0).strip()[:200],
                'year': year_match.group(0) if year_match else '',
            })
    seen = set()
    unique = []
    for e in education:
        k = e['degree'].lower()
        if k not in seen:
            seen.add(k)
            unique.append(e)
    return unique[:5]

def calculate_years(text):
    total = 0
    pattern = r'(\d{4})\s*[-\u2013\u2014to]+\s*(\d{4}|[Pp]resent|[Cc]urrent)'
    for m in re.finditer(pattern, text, re.IGNORECASE):
        start = int(m.group(1))
        end_str = m.group(2)
        from datetime import datetime
        end = datetime.now().year if end_str.lower() in ('present','current') else int(end_str)
        total = max(total, max(0, end - start))
    exp_match = re.search(r'(\d+)\+?\s*(?:years?|yrs?)\s*(?:of\s*)?exp', text, re.IGNORECASE)
    if exp_match:
        total = max(total, int(exp_match.group(1)))
    return min(total, 50)

def parse_resume_file(filepath):
    raw_text = extract_text_from_pdf(filepath)
    if not raw_text:
        return {'skills':[],'experience':[],'education':[],'summary':'Could not extract text from PDF.','years_of_experience':0,'raw_text':''}
    skills = extract_skills(raw_text)
    experience = extract_experience(raw_text)
    education = extract_education(raw_text)
    years = calculate_years(raw_text)
    summary = f"Professional with {years} years of experience. " if years else ""
    if skills:
        summary += f"Key skills: {', '.join(skills[:8])}."
    return {'skills':skills,'experience':experience,'education':education,'summary':summary,'years_of_experience':years,'raw_text':raw_text[:10000]}

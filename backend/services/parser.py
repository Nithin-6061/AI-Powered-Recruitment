import os
import PyPDF2
import docx

def extract_text_from_file(filepath):
    """Extracts text from PDF or DOCX files."""
    ext = os.path.splitext(filepath)[1].lower()
    text = ""
    
    if ext == '.pdf':
        with open(filepath, 'rb') as file:
            reader = PyPDF2.PdfReader(file)
            for page in reader.pages:
                text += page.extract_text() + "\n"
    elif ext == '.docx':
        doc = docx.Document(filepath)
        for para in doc.paragraphs:
            text += para.text + "\n"
            
    return text

def parse_resume_sections(text):
    """
    Very basic heuristic parser to identify sections like Skills, Education, Experience.
    In a production system, this would use NER or a more robust NLP approach.
    """
    sections = {
        'skills': '',
        'experience': '',
        'education': ''
    }
    
    current_section = None
    lines = text.split('\n')
    
    for line in lines:
        lower_line = line.strip().lower()
        if not lower_line:
            continue
            
        # Basic section detection
        if 'skills' in lower_line and len(lower_line) < 15:
            current_section = 'skills'
            continue
        elif ('experience' in lower_line or 'employment' in lower_line) and len(lower_line) < 15:
            current_section = 'experience'
            continue
        elif 'education' in lower_line and len(lower_line) < 15:
            current_section = 'education'
            continue
            
        if current_section:
            sections[current_section] += line + "\n"
            
    return sections

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import re

def clean_text(text):
    """Clean and normalize text by removing special characters and lowercasing."""
    text = re.sub(r'[^a-zA-Z0-9\s]', ' ', text)
    return text.lower().strip()

def extract_keywords(text, top_n=20):
    """Extract top keywords using TF-IDF."""
    # Using a predefined list of stop words would be better in production
    vectorizer = TfidfVectorizer(stop_words='english', max_features=50)
    try:
        vectorizer.fit([text])
        return list(vectorizer.vocabulary_.keys())
    except:
        return []

def calculate_match(resume_text, jd_text):
    """Calculate similarity score and identify matched/missing keywords."""
    clean_resume = clean_text(resume_text)
    clean_jd = clean_text(jd_text)
    
    # Calculate overall similarity using TF-IDF and Cosine Similarity
    vectorizer = TfidfVectorizer(stop_words='english')
    try:
        tfidf_matrix = vectorizer.fit_transform([clean_resume, clean_jd])
        # Match score between 0 and 100
        score = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0] * 100
    except:
        score = 0
        
    # Extract keywords for comparison
    resume_keywords = set(extract_keywords(clean_resume))
    jd_keywords = set(extract_keywords(clean_jd))
    
    matched_keywords = list(resume_keywords.intersection(jd_keywords))
    missing_keywords = list(jd_keywords.difference(resume_keywords))
    
    return {
        'match_score': round(score, 1),
        'matched_keywords': matched_keywords,
        'missing_keywords': missing_keywords
    }

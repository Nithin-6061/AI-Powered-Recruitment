import json
import os
import random

# For demonstration, we will use a simulated prediction since training a real ML model 
# requires a pre-existing dataset of resumes labeled with job categories.
def predict_category(resume_text):
    """
    Simulates predicting a job category based on resume text.
    In a real scenario, this would load a trained model (e.g., SVM, Naive Bayes)
    and use it to predict the category probabilities.
    """
    categories = [
        "Data Scientist",
        "Machine Learning Engineer",
        "Data Analyst",
        "Software Engineer",
        "Product Manager",
        "UX Designer",
        "DevOps Engineer"
    ]
    
    lower_text = resume_text.lower()
    
    # Simple heuristic to weight categories based on keywords
    weights = {c: random.uniform(10, 30) for c in categories}
    
    if "machine learning" in lower_text or "tensorflow" in lower_text:
        weights["Machine Learning Engineer"] += 50
    if "data" in lower_text or "statistics" in lower_text:
        weights["Data Scientist"] += 40
        weights["Data Analyst"] += 30
    if "react" in lower_text or "frontend" in lower_text or "javascript" in lower_text:
        weights["Software Engineer"] += 40
    if "design" in lower_text or "figma" in lower_text:
        weights["UX Designer"] += 40
        
    # Normalize to percentages
    total = sum(weights.values())
    results = [{"category": k, "confidence": round((v/total)*100, 1)} for k, v in weights.items()]
    
    # Sort by confidence descending
    results.sort(key=lambda x: x['confidence'], reverse=True)
    
    return results[:3] # Return top 3 predictions

def get_company_suggestions(category):
    """Reads company mapping JSON and returns suggestions for a category."""
    mapping_file = os.path.join(os.path.dirname(__file__), '..', 'company_mapping.json')
    try:
        with open(mapping_file, 'r') as f:
            mapping = json.load(f)
            return mapping.get(category, mapping.get("Default", []))
    except Exception as e:
        return ["Tech Giants (FAANG)", "Startups", "Enterprise Companies"]

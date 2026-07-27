import os
from dotenv import load_dotenv
load_dotenv()
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename
from services.parser import extract_text_from_file, parse_resume_sections
from services.matcher import calculate_match
from services.predictor import predict_category, get_company_suggestions
from services.interview_service import (
    get_questions_for_category,
    analyze_video_feed,
    analyze_audio_feed,
    evaluate_answer_text
)

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = 'uploads'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

@app.route('/api/upload-resume', methods=['POST'])
def upload_resume():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    
    if file and file.filename.endswith(('.pdf', '.docx')):
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        try:
            text = extract_text_from_file(filepath)
            sections = parse_resume_sections(text)
            
            # Clean up the file after extraction
            os.remove(filepath)
            
            return jsonify({
                'message': 'File successfully processed',
                'text': text,
                'sections': sections
            })
        except Exception as e:
            return jsonify({'error': str(e)}), 500
            
    return jsonify({'error': 'Invalid file type. Only PDF and DOCX are supported.'}), 400

@app.route('/api/analyze', methods=['POST'])
def analyze():
    data = request.json
    if not data or 'resume_text' not in data or 'job_description' not in data:
        return jsonify({'error': 'resume_text and job_description are required'}), 400
        
    resume_text = data['resume_text']
    job_description = data['job_description']
    
    result = calculate_match(resume_text, job_description)
    return jsonify(result)

@app.route('/api/predict-category', methods=['POST'])
def predict():
    data = request.json
    if not data or 'resume_text' not in data:
        return jsonify({'error': 'resume_text is required'}), 400
        
    resume_text = data['resume_text']
    predictions = predict_category(resume_text)
    
    # Get top category for company suggestions
    top_category = predictions[0]['category'] if predictions else None
    companies = get_company_suggestions(top_category) if top_category else []
    
    return jsonify({
        'predictions': predictions,
        'companies': companies
    })

# --- MOCK INTERVIEW ENDPOINTS ---

@app.route('/api/generate-questions', methods=['POST'])
def generate_questions():
    data = request.json
    if not data or 'category' not in data:
        return jsonify({'error': 'category is required'}), 400
        
    category = data['category']
    questions = get_questions_for_category(category)
    return jsonify({'questions': questions})

@app.route('/api/analyze-video', methods=['POST'])
def analyze_video():
    if 'file' not in request.files:
        return jsonify({'error': 'No video file part'}), 400
        
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
        
    if file:
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        result = analyze_video_feed(filepath)
        
        # Cleanup
        if os.path.exists(filepath):
            os.remove(filepath)
            
        return jsonify(result)
        
@app.route('/api/analyze-audio', methods=['POST'])
def analyze_audio():
    if 'file' not in request.files:
        return jsonify({'error': 'No audio file part'}), 400
        
    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
        
    if file:
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        result = analyze_audio_feed(filepath)
        
        # Cleanup
        if os.path.exists(filepath):
            os.remove(filepath)
            
        return jsonify(result)

@app.route('/api/evaluate-answer', methods=['POST'])
def evaluate_answer():
    data = request.json
    if not data or 'transcribed_text' not in data or 'question' not in data or 'keywords' not in data:
        return jsonify({'error': 'transcribed_text, question, and keywords are required'}), 400
        
    result = evaluate_answer_text(data['transcribed_text'], data['keywords'], data['question'])
    return jsonify(result)

@app.route('/api/generate-final-report', methods=['POST'])
def generate_final_report():
    data = request.json
    if not data or 'resume_score' not in data or 'interview_scores' not in data:
        return jsonify({'error': 'resume_score and interview_scores are required'}), 400
        
    resume_score = float(data.get('resume_score', 0))
    interview_scores = data.get('interview_scores', [])
    
    if not interview_scores:
        return jsonify({'error': 'No interview scores provided'}), 400
        
    # Calculate averages
    avg_relevance = sum(s.get('relevance_score', 0) for s in interview_scores) / len(interview_scores)
    avg_confidence = sum(s.get('confidence_score', 0) for s in interview_scores) / len(interview_scores)
    avg_clarity = sum(s.get('clarity_score', 0) for s in interview_scores) / len(interview_scores)
    
    # Unified Scoring Formula
    # Final Score = (Resume Match % × 0.3) + (Interview Answer Quality % × 0.4) + 
    #               (Confidence/Body Language % × 0.2) + (Communication Score % × 0.1)
    
    final_score = (resume_score * 0.3) + (avg_relevance * 0.4) + (avg_confidence * 0.2) + (avg_clarity * 0.1)
    
    report = {
        'final_score': round(final_score),
        'metrics': {
            'resume_match': round(resume_score),
            'technical_knowledge': round(avg_relevance),
            'confidence': round(avg_confidence),
            'communication': round(avg_clarity)
        },
        'question_breakdown': interview_scores
    }
    
    return jsonify(report)

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug_mode = os.environ.get('FLASK_ENV', 'development') == 'development'
    
    if debug_mode:
        app.run(debug=True, port=port, host='0.0.0.0')
    else:
        # Use Waitress for production serving when run directly
        from waitress import serve
        print(f"Starting production server on port {port}...")
        serve(app, host='0.0.0.0', port=port)

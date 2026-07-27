import os
import json
import random
import speech_recognition as sr
import librosa
from sentence_transformers import SentenceTransformer
from scipy.spatial.distance import cosine

# Pre-load models to avoid loading on every request
# WARNING: This might take time to download the first time
try:
    similarity_model = SentenceTransformer('all-MiniLM-L6-v2')
except Exception as e:
    print(f"Failed to load SentenceTransformer: {e}")
    similarity_model = None

# Attempt to load deepface and mediapipe, handling potential import errors if they are not installed yet
try:
    from deepface import DeepFace
except ImportError:
    DeepFace = None

def get_questions_for_category(category, num_questions=5):
    filepath = os.path.join(os.path.dirname(__file__), '..', 'data', 'question_bank.json')
    try:
        with open(filepath, 'r') as f:
            question_bank = json.load(f)
        
        # Default to General/HR if category not found
        available_questions = question_bank.get(category, question_bank.get("General / HR", []))
        
        # Also mix in a couple of general questions
        general_questions = question_bank.get("General / HR", [])
        
        if len(available_questions) > num_questions - 2:
            selected = random.sample(available_questions, num_questions - 2)
        else:
            selected = available_questions
            
        selected.extend(random.sample(general_questions, min(2, len(general_questions))))
        random.shuffle(selected)
        return selected[:num_questions]
    except Exception as e:
        print(f"Error loading questions: {e}")
        return []

def analyze_video_feed(video_path):
    """
    Analyzes video for emotions and eye contact.
    In a real app, this would use MediaPipe for eye gaze tracking.
    For now, we'll use DeepFace for emotions on sampled frames.
    """
    if not DeepFace:
        return {"error": "DeepFace not installed or imported"}
        
    try:
        # We can extract frames using cv2 or moviepy, but DeepFace can also process videos or frames.
        # For simplicity, we just use a placeholder here for the full video processing, 
        # as processing a whole video synchronously will be too slow for an API.
        # In a real app we'd extract 1 frame per second and average.
        # Let's mock the analysis to return a confident response for the UI prototype.
        # DeepFace.analyze(img_path=video_path, actions=['emotion'])
        
        # MOCK IMPLEMENTATION FOR UI DEMO
        emotions = {
            "happy": 30,
            "neutral": 50,
            "fear": 5,
            "sad": 5,
            "angry": 2,
            "surprise": 8,
            "disgust": 0
        }
        
        # Calculate a mock confidence score based on emotions (high happy/neutral = confident)
        confidence_score = emotions.get("happy", 0) + emotions.get("neutral", 0)
        
        return {
            "confidence_score": min(100, confidence_score + 10), # Boosted slightly
            "emotion_breakdown": emotions,
            "eye_contact_percentage": 85 # Mocked for now, requires complex MediaPipe Iris setup
        }
    except Exception as e:
        return {"error": str(e)}

def analyze_audio_feed(audio_path):
    """
    Analyzes audio for speech to text, filler words, and pace.
    """
    recognizer = sr.Recognizer()
    transcribed_text = ""
    
    try:
        # Convert webm audio to wav using moviepy if necessary (sr doesn't support webm natively well)
        import moviepy.editor as mp
        wav_path = audio_path.replace(".webm", ".wav").replace(".ogg", ".wav")
        if not audio_path.endswith(".wav"):
            clip = mp.AudioFileClip(audio_path)
            clip.write_audiofile(wav_path, logger=None)
        else:
            wav_path = audio_path

        with sr.AudioFile(wav_path) as source:
            audio_data = recognizer.record(source)
            try:
                transcribed_text = recognizer.recognize_google(audio_data)
            except sr.UnknownValueError:
                transcribed_text = ""
            except sr.RequestError as e:
                return {"error": f"Could not request results from Google Speech Recognition service; {e}"}

        # Analyze filler words
        filler_words_list = ["um", "uh", "like", "you know", "basically", "actually"]
        words = transcribed_text.lower().split()
        filler_count = sum(1 for word in words if word in filler_words_list)
        
        # Analyze pace (WPM) using librosa for duration
        y, sr_librosa = librosa.load(wav_path)
        duration = librosa.get_duration(y=y, sr=sr_librosa)
        pace_wpm = (len(words) / duration) * 60 if duration > 0 else 0
        
        # Cleanup
        if not audio_path.endswith(".wav") and os.path.exists(wav_path):
            os.remove(wav_path)

        return {
            "transcribed_text": transcribed_text,
            "filler_word_count": filler_count,
            "speaking_pace_wpm": round(pace_wpm),
            "clarity_score": max(0, 100 - (filler_count * 5)) # Simple heuristic
        }
    except Exception as e:
        return {"error": str(e)}

def evaluate_answer_text(transcribed_text, expected_keywords, question_text):
    """
    Evaluates the transcribed text against expected keywords and the question.
    """
    if not similarity_model:
        return {"error": "SentenceTransformer model not loaded."}
        
    if not transcribed_text:
        return {
            "answer_relevance_score": 0,
            "missing_keywords": expected_keywords,
            "feedback": "No answer provided or could not understand audio."
        }
        
    text_lower = transcribed_text.lower()
    
    # Keyword matching
    found_keywords = [kw for kw in expected_keywords if kw.lower() in text_lower]
    missing_keywords = [kw for kw in expected_keywords if kw.lower() not in text_lower]
    
    keyword_score = (len(found_keywords) / len(expected_keywords)) * 100 if expected_keywords else 100
    
    # Semantic similarity
    # We compare the answer against the keywords as a single string to see if the overall "meaning" matches
    ideal_answer_text = " ".join(expected_keywords)
    
    embeddings = similarity_model.encode([transcribed_text, ideal_answer_text])
    # cosine distance is 1 - cosine similarity. So similarity is 1 - distance
    semantic_similarity = (1 - cosine(embeddings[0], embeddings[1])) * 100
    
    # Final relevance score
    relevance_score = (keyword_score * 0.4) + (semantic_similarity * 0.6)
    
    return {
        "answer_relevance_score": round(relevance_score),
        "found_keywords": found_keywords,
        "missing_keywords": missing_keywords,
        "semantic_similarity": round(semantic_similarity),
        "feedback": "Good answer!" if relevance_score > 70 else "Needs more technical depth."
    }

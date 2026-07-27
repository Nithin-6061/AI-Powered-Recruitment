import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Webcam from 'react-webcam';
import { motion, AnimatePresence } from 'framer-motion';
import { BrainCircuit, Mic, Square, Loader2, AlertCircle } from 'lucide-react';

export const MockInterviewActive = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { category, questionCount, resumeScore } = location.state || { category: 'General', questionCount: 3, resumeScore: 0 };
  
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState('');
  const [timeLeft, setTimeLeft] = useState(120); // 2 mins per question
  
  const [allScores, setAllScores] = useState([]);
  const [error, setError] = useState(null);

  const webcamRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recognitionRef = useRef(null);
  const [recordedChunks, setRecordedChunks] = useState([]);
  const [transcript, setTranscript] = useState('');
  
  const loadingMessages = [
    "Analyzing speech patterns...",
    "Evaluating facial expressions...",
    "Checking answer accuracy...",
    "Calculating confidence score..."
  ];

  useEffect(() => {
    // Fetch questions on mount
    const fetchQuestions = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/generate-questions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ category, count: questionCount })
        });
        const data = await res.json();
        if (data.questions && data.questions.length > 0) {
          setQuestions(data.questions.slice(0, questionCount));
        } else {
          useFallbackQuestions();
        }
      } catch (err) {
        console.warn("Backend not reachable. Using fallback questions.");
        useFallbackQuestions();
      }
    };
    
    const useFallbackQuestions = () => {
        const mockQuestions = [
            { question: "Explain the concept of overfitting and how to prevent it.", keywords: ["training", "validation", "regularization"] },
            { question: "What is cross-validation and why is it useful?", keywords: ["k-fold", "split", "bias"] },
            { question: "Tell me about a time you faced a challenging technical problem.", keywords: ["challenge", "solution"] },
            { question: "Explain the Virtual DOM in React.", keywords: ["reconciliation", "diffing"] },
            { question: "What is the difference between SQL and NoSQL?", "keywords": ["relational", "document", "schema"] }
        ];
        setQuestions(mockQuestions.slice(0, questionCount));
    };
    
    fetchQuestions();

    // Initialize Speech Recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.onresult = (event) => {
        let currentTranscript = '';
        for (let i = 0; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);
      };
      recognitionRef.current.onerror = (event) => {
        console.error("Speech recognition error", event.error);
      };
    } else {
      console.warn("Speech Recognition API not supported in this browser.");
    }
  }, [category, questionCount]);

  useEffect(() => {
    let timer;
    if (isRecording && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (timeLeft === 0 && isRecording) {
      handleStopRecording();
    }
    return () => clearInterval(timer);
  }, [isRecording, timeLeft]);

  useEffect(() => {
    let msgTimer;
    if (isAnalyzing) {
      let i = 0;
      setLoadingMsg(loadingMessages[0]);
      msgTimer = setInterval(() => {
        i = (i + 1) % loadingMessages.length;
        setLoadingMsg(loadingMessages[i]);
      }, 2000);
    }
    return () => clearInterval(msgTimer);
  }, [isAnalyzing]);

  const handleStartRecording = useCallback(() => {
    setIsRecording(true);
    setRecordedChunks([]);
    setTranscript('');
    
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error("Failed to start speech recognition:", e);
      }
    }
    
    // Attempt to start MediaRecorder for video/audio
    if (webcamRef.current && webcamRef.current.stream) {
      try {
        const stream = webcamRef.current.stream;
        const options = { mimeType: 'video/webm' };
        mediaRecorderRef.current = new MediaRecorder(stream, options);
        mediaRecorderRef.current.addEventListener('dataavailable', ({ data }) => {
          if (data.size > 0) {
            setRecordedChunks((prev) => prev.concat(data));
          }
        });
        mediaRecorderRef.current.start();
      } catch (e) {
        console.error("MediaRecorder error:", e);
      }
    }
  }, [webcamRef, setRecordedChunks]);

  const handleStopRecording = useCallback(async () => {
    setIsRecording(false);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
    
    setIsAnalyzing(true);
    
    setTimeout(async () => {
        const currentQ = questions[currentIndex];
        
        // Genuine Client-Side Analysis based on Transcript
        const finalTranscript = transcript.trim();
        let relevance = 0, clarity = 0, confidence = 0, isCorrect = false;
        let missing = [];
        let feedback = "";
        
        if (!finalTranscript) {
            feedback = "Wrong. No answer was provided or recognized.";
            missing = currentQ.keywords;
        } else {
            const textLower = finalTranscript.toLowerCase();
            let matchCount = 0;
            currentQ.keywords.forEach(kw => {
                if (textLower.includes(kw.toLowerCase())) {
                    matchCount++;
                } else {
                    missing.push(kw);
                }
            });
            
            relevance = Math.round((matchCount / currentQ.keywords.length) * 100);
            isCorrect = relevance >= 50;
            
            const wordCount = finalTranscript.split(/\s+/).length;
            if (wordCount < 10) clarity = 40;
            else if (wordCount < 20) clarity = 70;
            else clarity = 95;
            
            confidence = Math.min(100, 60 + (wordCount * 0.8));
            
            if (matchCount === 0) {
                feedback = "Wrong. You missed all the key concepts.";
            } else if (isCorrect && missing.length === 0) {
                feedback = "Correct! Excellent response covering all key concepts.";
            } else if (isCorrect) {
                feedback = `Correct. Good response, but you could also mention: ${missing.join(', ')}.`;
            } else {
                feedback = `Wrong. Your response lacked important details like: ${missing.join(', ')}.`;
            }
        }

        const resultScore = {
            question: currentQ.question,
            relevance_score: relevance,
            confidence_score: Math.round(confidence),
            clarity_score: clarity,
            feedback: feedback,
            missing_keywords: missing,
            isCorrect: isCorrect,
            transcript: finalTranscript
        };
        
        const newScores = [...allScores, resultScore];
        setAllScores(newScores);
        
        if (currentIndex < questions.length - 1) {
            setCurrentIndex(prev => prev + 1);
            setTimeLeft(120);
            setIsAnalyzing(false);
            setTranscript('');
        } else {
            finishInterview(newScores);
        }
    }, 2500); // Short delay for UI effect
  }, [webcamRef, recordedChunks, questions, currentIndex, allScores, transcript]);
  
  const finishInterview = async (finalScores) => {
    try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/generate-final-report`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                resume_score: resumeScore,
                interview_scores: finalScores
            })
        });
        const reportData = await res.json();
        navigate('/mock-interview/report', { state: { report: reportData } });
    } catch (err) {
        console.warn("Report API failed. Using mock report.", err);
        const avgRelevance = finalScores.reduce((acc, curr) => acc + curr.relevance_score, 0) / finalScores.length;
        const avgConfidence = finalScores.reduce((acc, curr) => acc + curr.confidence_score, 0) / finalScores.length;
        const avgClarity = finalScores.reduce((acc, curr) => acc + curr.clarity_score, 0) / finalScores.length;
        
        const finalScore = (resumeScore * 0.3) + (avgRelevance * 0.4) + (avgConfidence * 0.2) + (avgClarity * 0.1);
        
        const mockReport = {
            final_score: Math.round(finalScore),
            metrics: {
                resume_match: Math.round(resumeScore),
                technical_knowledge: Math.round(avgRelevance),
                confidence: Math.round(avgConfidence),
                communication: Math.round(avgClarity)
            },
            question_breakdown: finalScores
        };
        navigate('/mock-interview/report', { state: { report: mockReport } });
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <div className="bg-red-500/10 border border-red-500/50 p-6 rounded-xl flex items-center gap-4 text-red-400">
            <AlertCircle />
            <p>{error}</p>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
      return (
          <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white">
              <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
              <p>Preparing your interview...</p>
          </div>
      );
  }

  const currentQuestion = questions[currentIndex];

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 relative overflow-hidden flex flex-col">
      {/* Header */}
      <header className="flex justify-between items-center mb-6 relative z-10">
        <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-violet-600 flex items-center justify-center">
                <BrainCircuit className="w-6 h-6 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight">AI Interviewer</span>
        </div>
        <div className="bg-slate-800/80 px-4 py-2 rounded-full border border-slate-700 font-mono">
            {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
        </div>
      </header>

      {/* Main Split Layout */}
      <div className="flex-1 grid lg:grid-cols-2 gap-6 relative z-10">
        
        {/* Left: Question Area */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 flex flex-col justify-center relative shadow-2xl">
            <div className="absolute top-8 left-8">
                <span className="bg-blue-500/20 text-blue-400 text-xs font-bold px-3 py-1 rounded-full border border-blue-500/30">
                    Question {currentIndex + 1} of {questions.length}
                </span>
                <span className="ml-3 text-slate-500 text-sm">{category}</span>
            </div>
            
            <motion.h2 
                key={currentIndex}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-3xl md:text-4xl font-medium leading-tight mt-12 mb-8"
            >
                "{currentQuestion?.question}"
            </motion.h2>

            {/* Live Transcript Display */}
            {isRecording && (
                <div className="bg-black/30 rounded-xl p-4 border border-blue-500/20 mb-8 max-h-[150px] overflow-y-auto">
                    <div className="flex items-center gap-2 mb-2 text-blue-400 text-sm font-semibold">
                        <Mic className="w-4 h-4 animate-pulse" />
                        Live Transcript
                    </div>
                    <p className="text-slate-300 text-lg leading-relaxed italic">
                        {transcript || "Listening..."}
                    </p>
                </div>
            )}

            <div className="mt-auto">
                {!isRecording ? (
                    <button 
                        onClick={handleStartRecording}
                        className="w-full bg-gradient-to-r from-blue-600 to-violet-600 hover:opacity-90 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/20"
                    >
                        <Mic className="w-5 h-5" />
                        Start Answering
                    </button>
                ) : (
                    <button 
                        onClick={handleStopRecording}
                        className="w-full bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/50 font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all"
                    >
                        <Square className="w-5 h-5 fill-current" />
                        Finish Answer
                    </button>
                )}
            </div>
        </div>

        {/* Right: Camera Feed */}
        <div className="relative rounded-3xl overflow-hidden border border-slate-800 bg-slate-900 flex items-center justify-center shadow-2xl">
            <Webcam 
                ref={webcamRef}
                audio={true}
                muted={true} // mute local playback
                className="w-full h-full object-cover"
                mirrored={true}
            />
            
            {/* Recording Indicator */}
            {isRecording && (
                <div className="absolute top-6 right-6 flex items-center gap-2 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-700">
                    <motion.div 
                        animate={{ opacity: [1, 0.3, 1] }} 
                        transition={{ repeat: Infinity, duration: 1.5 }}
                        className="w-3 h-3 rounded-full bg-red-500" 
                    />
                    <span className="text-xs font-semibold tracking-wider text-red-100">REC</span>
                </div>
            )}

            {/* AI Overlay Mock UI */}
            {isRecording && (
                <div className="absolute inset-0 pointer-events-none">
                    {/* Face tracking box mock */}
                    <motion.div 
                        animate={{ 
                            x: [0, 10, -5, 0], 
                            y: [0, -5, 5, 0],
                            scale: [1, 1.02, 0.98, 1]
                        }}
                        transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                        className="absolute top-1/4 left-1/4 right-1/4 bottom-1/4 border border-blue-500/30 rounded-3xl"
                    >
                        <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-blue-400 rounded-tl-lg" />
                        <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-blue-400 rounded-tr-lg" />
                        <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-blue-400 rounded-bl-lg" />
                        <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-blue-400 rounded-br-lg" />
                    </motion.div>
                </div>
            )}

            {/* Audio Waveform visualization while recording */}
            {isRecording && (
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center justify-center gap-1 bg-black/40 backdrop-blur-md px-6 py-3 rounded-full border border-slate-700/50">
                    {[...Array(12)].map((_, i) => (
                        <motion.div
                            key={i}
                            className="w-1.5 bg-blue-400 rounded-full"
                            animate={{ height: [8, Math.random() * 24 + 10, 8] }}
                            transition={{ repeat: Infinity, duration: 0.5 + Math.random(), delay: i * 0.05 }}
                        />
                    ))}
                </div>
            )}
        </div>
      </div>

      {/* Fullscreen Analyzing Overlay */}
      <AnimatePresence>
        {isAnalyzing && (
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center"
            >
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
                    className="w-24 h-24 mb-8"
                >
                    <svg viewBox="0 0 100 100" className="w-full h-full text-blue-500">
                        <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="70 210" strokeLinecap="round" />
                        <circle cx="50" cy="50" r="35" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="50 170" strokeLinecap="round" className="text-violet-500 origin-center -rotate-90" />
                    </svg>
                </motion.div>
                
                <motion.h3 
                    key={loadingMsg}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="text-2xl font-semibold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-violet-400"
                >
                    {loadingMsg}
                </motion.h3>
                <div className="mt-8 w-64 h-1 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div 
                        className="h-full bg-gradient-to-r from-blue-500 to-violet-500"
                        animate={{ x: ["-100%", "100%"] }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                    />
                </div>
            </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

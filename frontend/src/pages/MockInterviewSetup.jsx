import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Webcam from 'react-webcam';
import { motion } from 'framer-motion';
import { Camera, Mic, PlayCircle, Settings, CheckCircle } from 'lucide-react';

export const MockInterviewSetup = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const predictedCategory = location.state?.category || 'Data Scientist';
  const resumeScore = location.state?.resumeScore || 0;
  
  const [camReady, setCamReady] = useState(false);
  const [micReady, setMicReady] = useState(false);
  const [questionCount, setQuestionCount] = useState(3);
  
  // Dummy effect for testing mic
  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(() => setMicReady(true))
      .catch((err) => console.error("Mic error:", err));
  }, []);

  const handleStart = () => {
    navigate('/mock-interview/active', {
      state: {
        category: predictedCategory,
        questionCount: questionCount,
        resumeScore: resumeScore
      }
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-600/20 blur-[120px]" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-violet-600/20 blur-[120px]" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl w-full bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-2xl relative z-10"
      >
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-violet-400 mb-4">
            AI Interview Setup
          </h1>
          <p className="text-slate-400">Let's make sure everything is working perfectly.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-10">
          {/* Camera Setup */}
          <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50 flex flex-col items-center">
            <div className="flex items-center gap-3 mb-6 w-full">
              <Camera className="w-6 h-6 text-blue-400" />
              <h2 className="text-xl font-semibold">Camera Check</h2>
              {camReady && <CheckCircle className="w-5 h-5 text-emerald-400 ml-auto" />}
            </div>
            <div className="w-full aspect-video bg-slate-950 rounded-xl overflow-hidden border border-slate-700/50 relative">
              <Webcam 
                audio={false}
                onUserMedia={() => setCamReady(true)}
                className="w-full h-full object-cover"
                mirrored={true}
              />
            </div>
          </div>

          {/* Audio Setup */}
          <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50 flex flex-col">
            <div className="flex items-center gap-3 mb-6">
              <Mic className="w-6 h-6 text-violet-400" />
              <h2 className="text-xl font-semibold">Microphone Check</h2>
              {micReady && <CheckCircle className="w-5 h-5 text-emerald-400 ml-auto" />}
            </div>
            
            <div className="flex-1 flex flex-col justify-center items-center gap-6">
              {/* Mock Audio Waveform */}
              <div className="flex items-center gap-1 h-16 w-full px-8">
                {[...Array(20)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="flex-1 bg-gradient-to-t from-violet-600 to-blue-400 rounded-full"
                    animate={{ height: micReady ? ['20%', '80%', '40%', '100%', '30%'] : '10%' }}
                    transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.1, ease: 'easeInOut' }}
                  />
                ))}
              </div>
              <p className="text-slate-400 text-sm text-center">
                Speak to test your microphone. The visualizer will react to your voice.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-6 bg-slate-950/50 p-6 rounded-2xl border border-slate-800">
          <div className="flex items-center gap-4 w-full md:w-auto">
            <Settings className="w-5 h-5 text-slate-400" />
            <div>
              <p className="text-sm text-slate-400">Target Role</p>
              <p className="font-semibold text-blue-400">{predictedCategory}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 w-full md:w-auto">
            <p className="text-sm text-slate-400">Questions:</p>
            <select 
              value={questionCount} 
              onChange={(e) => setQuestionCount(Number(e.target.value))}
              className="bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={3}>3 Questions</option>
              <option value={5}>5 Questions</option>
              <option value={7}>7 Questions</option>
            </select>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleStart}
            disabled={!camReady || !micReady}
            className={`w-full md:w-auto px-8 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
              camReady && micReady 
                ? 'bg-gradient-to-r from-blue-600 to-violet-600 hover:shadow-lg hover:shadow-blue-500/25 text-white' 
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            <PlayCircle className="w-5 h-5" />
            Start Interview
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};

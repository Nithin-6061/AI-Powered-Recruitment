import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, FileText, CheckCircle, Loader2, Target, Brain } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { analyzeResumeATS } from '../lib/atsScorer';

export function DashboardPage() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [jd, setJd] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [atsResult, setAtsResult] = useState(null);
  const [isCalculatingAts, setIsCalculatingAts] = useState(false);

  const analysisTexts = ["Extracting Skills...", "Comparing with JD...", "Calculating Match...", "Finalizing Report..."];

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setIsDragging(true);
    else if (e.type === 'dragleave') setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      simulateUpload(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      simulateUpload(e.target.files[0]);
    }
  };

  const simulateUpload = (selectedFile) => {
    setIsUploading(true);
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setFile(selectedFile);
          setIsUploading(false);
          runAtsCheck(selectedFile);
          return 100;
        }
        return prev + 10;
      });
    }, 100);
  };

  const runAtsCheck = async (uploadedFile) => {
    setIsCalculatingAts(true);
    setAtsResult(null);
    const result = await analyzeResumeATS(uploadedFile);
    setAtsResult(result);
    setIsCalculatingAts(false);
  };

  const handleAnalyze = () => {
    if (!file || !jd) return;
    setIsAnalyzing(true);
    
    // Simulate analysis steps
    let step = 0;
    const interval = setInterval(() => {
      step += 1;
      setAnalysisStep(step);
      if (step >= analysisTexts.length) {
        clearInterval(interval);
        // Simulate API call and redirect
        setTimeout(() => {
          navigate('/results', { state: { atsResult: atsResult } });
        }, 500);
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen pt-24 px-6 pb-12">
      <div className="max-w-6xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
          <h1 className="text-3xl font-bold mb-2">New Analysis</h1>
          <p className="text-gray-400">Upload a candidate's resume and provide the job description to get started.</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload Zone */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
            <Card className="h-full min-h-[400px] flex flex-col relative">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <FileText className="text-[var(--color-neon-cyan)]" /> Resume
              </h2>
              
              <div 
                className={`flex-1 flex flex-col items-center justify-center border-2 border-dashed rounded-xl transition-all ${
                  isDragging ? 'border-[var(--color-electric-blue)] bg-[var(--color-electric-blue)]/10' : 'border-white/20 hover:border-white/40'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                {!file && !isUploading && (
                  <div className="text-center p-8">
                    <motion.div whileHover={{ y: -5 }} className="inline-block mb-4">
                      <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto">
                        <UploadCloud className="h-8 w-8 text-[var(--color-electric-blue)]" />
                      </div>
                    </motion.div>
                    <p className="font-semibold text-lg mb-1">Drag & Drop Resume</p>
                    <p className="text-gray-400 text-sm mb-6">or click to browse</p>
                    <input type="file" id="resume-upload" className="hidden" accept=".pdf,.docx" onChange={handleFileChange} />
                    <Button variant="outline" className="cursor-pointer pointer-events-auto" onClick={() => document.getElementById('resume-upload').click()}>Browse Files</Button>
                    <div className="mt-6 flex gap-2 justify-center">
                      <span className="px-2 py-1 rounded text-xs bg-white/10 text-gray-300">PDF</span>
                      <span className="px-2 py-1 rounded text-xs bg-white/10 text-gray-300">DOCX</span>
                    </div>
                  </div>
                )}

                {isUploading && (
                  <div className="w-full max-w-xs px-8">
                    <p className="text-center mb-4">Uploading...</p>
                    <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                      <motion.div 
                        className="h-full bg-gradient-to-r from-[var(--color-electric-blue)] to-[var(--color-violet)]"
                        initial={{ width: 0 }}
                        animate={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {file && !isUploading && (
                  <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center p-8 flex flex-col items-center">
                    <div className="w-16 h-16 rounded-full bg-[var(--color-success-green)]/20 flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="h-8 w-8 text-[var(--color-success-green)]" />
                    </div>
                    <p className="font-bold text-lg text-[var(--color-success-green)] mb-1">Upload Complete</p>
                    <p className="text-gray-300 mb-6 truncate max-w-[200px] mx-auto">{file.name}</p>
                    
                    {isCalculatingAts ? (
                      <div className="flex items-center gap-2 text-blue-400 mb-4">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm">Calculating ATS Score...</span>
                      </div>
                    ) : atsResult ? (
                      <div className="w-full bg-slate-900/50 rounded-xl p-4 border border-slate-700/50 mb-6 text-left">
                        <div className="flex justify-between items-center mb-3 border-b border-slate-700/50 pb-2">
                          <span className="font-semibold text-slate-200">Genuine ATS Score</span>
                          <span className={`text-xl font-bold ${atsResult.score >= 80 ? 'text-emerald-400' : atsResult.score >= 50 ? 'text-amber-400' : 'text-red-400'}`}>
                            {atsResult.score}/100
                          </span>
                        </div>
                        <ul className="text-xs space-y-1">
                          {atsResult.feedback.map((msg, i) => (
                            <li key={i} className="flex items-start gap-1">
                              <span className="text-blue-400 shrink-0 mt-0.5">•</span>
                              <span className="text-slate-400">{msg}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    <Button variant="ghost" className="text-sm" onClick={() => { setFile(null); setAtsResult(null); }}>Remove File</Button>
                  </motion.div>
                )}
              </div>
            </Card>
          </motion.div>

          {/* JD Input Panel */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
            <Card className="h-full min-h-[400px] flex flex-col">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Target className="text-[var(--color-violet)]" /> Job Description
              </h2>
              <div className="flex-1 flex flex-col">
                <textarea 
                  className="flex-1 w-full bg-black/20 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-[var(--color-violet)] transition-colors resize-none mb-2"
                  placeholder="Paste the job description here..."
                  value={jd}
                  onChange={(e) => setJd(e.target.value)}
                />
                <div className="flex justify-between items-center mt-2">
                  <span className="text-xs text-gray-500">{jd.length} characters</span>
                  <Button 
                    onClick={handleAnalyze} 
                    disabled={!file || !jd || isAnalyzing}
                    className="w-40"
                  >
                    {isAnalyzing ? <Loader2 className="animate-spin h-5 w-5" /> : 'Analyze Now'}
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </div>

      {/* Fullscreen Analysis Loading State */}
      <AnimatePresence>
        {isAnalyzing && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--color-navy)]/95 backdrop-blur-xl"
          >
            <div className="relative w-32 h-32 mb-8">
              {/* Pulsing rings */}
              <motion.div 
                animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }} 
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 rounded-full border border-[var(--color-electric-blue)]"
              />
              <motion.div 
                animate={{ scale: [1, 1.8, 1], opacity: [0.3, 0, 0.3] }} 
                transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                className="absolute inset-0 rounded-full border border-[var(--color-violet)]"
              />
              {/* Center icon */}
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[var(--color-electric-blue)] to-[var(--color-violet)] rounded-full shadow-[0_0_30px_rgba(139,92,246,0.5)]">
                <Brain className="h-12 w-12 text-white animate-pulse" />
              </div>
            </div>
            
            {/* Rotating text */}
            <div className="h-8 overflow-hidden text-center mb-8 relative w-64">
              <AnimatePresence mode="wait">
                <motion.p
                  key={analysisStep}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -20, opacity: 0 }}
                  className="text-xl font-bold text-gradient absolute w-full"
                >
                  {analysisTexts[Math.min(analysisStep, analysisTexts.length - 1)]}
                </motion.p>
              </AnimatePresence>
            </div>

            {/* Progress Bar */}
            <div className="w-64 h-1 bg-white/10 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-gradient-to-r from-[var(--color-electric-blue)] to-[var(--color-neon-cyan)]"
                initial={{ width: '0%' }}
                animate={{ width: `${(Math.min(analysisStep, analysisTexts.length - 1) / (analysisTexts.length - 1)) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

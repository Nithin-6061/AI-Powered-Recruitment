import React, { useState, useEffect } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { FileText, CheckCircle, Brain, Target, ArrowRight, Play, UploadCloud, FileSearch, X } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

export function LandingPage() {
  const navigate = useNavigate();
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], [0, -50]);

  // Animated counters
  const [resumes, setResumes] = useState(0);
  const [accuracy, setAccuracy] = useState(0);
  const [companies, setCompanies] = useState(0);
  const [showDemo, setShowDemo] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setResumes(prev => (prev < 10000 ? prev + 150 : 10000));
      setAccuracy(prev => (prev < 95 ? prev + 2 : 95));
      setCompanies(prev => (prev < 500 ? prev + 8 : 500));
    }, 30);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-12">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[var(--color-electric-blue)]/20 rounded-full blur-[100px] animate-pulse pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[var(--color-violet)]/20 rounded-full blur-[100px] animate-pulse pointer-events-none" />
        
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="flex-1 text-center lg:text-left z-10"
        >
          <h1 className="text-5xl lg:text-7xl font-bold mb-6 tracking-tight">
            AI-Powered <span className="text-gradient">Recruitment</span>
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto lg:mx-0">
            Instantly match resumes to job descriptions with advanced NLP. Discover the best candidates in seconds, not hours.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
            <Link to="/dashboard">
              <Button className="text-lg px-8 py-6 rounded-full w-full sm:w-auto">
                Try Now <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Button onClick={() => setShowDemo(true)} variant="outline" className="text-lg px-8 py-6 rounded-full border-[var(--color-electric-blue)]">
              Watch Demo <Play className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </motion.div>

        <motion.div 
          style={{ y }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="flex-1 relative z-10"
        >
          <div className="relative w-full max-w-md mx-auto aspect-[16/10] transform rotate-3 hover:rotate-0 transition-all duration-700 mt-8">
            {/* Background Glow */}
            <div className="absolute inset-0 bg-gradient-to-tr from-[var(--color-electric-blue)] to-[var(--color-violet)] blur-3xl opacity-20 rounded-3xl" />
            
            {/* The Resume Document */}
            <Card className="absolute inset-0 bg-slate-900 border-[var(--color-electric-blue)]/50 border-2 overflow-hidden shadow-[0_0_50px_-12px_rgba(0,195,255,0.4)] flex flex-col">
              
              {/* Scanning Laser Animation */}
              <motion.div 
                animate={{ top: ['0%', '100%', '0%'] }}
                transition={{ repeat: Infinity, duration: 2.5, ease: "linear" }}
                className="absolute left-0 right-0 h-1 bg-[var(--color-neon-cyan)] shadow-[0_0_20px_5px_rgba(0,255,255,0.6)] z-30"
              />

              {/* Blurred Resume Content using Real Elements */}
              <div className="p-6 flex-1 flex flex-col gap-4 opacity-70 filter blur-[4px] select-none pointer-events-none">
                {/* Header */}
                <div className="flex gap-4 items-center border-b border-white/20 pb-4">
                  <img 
                    src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200" 
                    alt="Profile" 
                    className="w-12 h-12 rounded-full object-cover grayscale"
                  />
                  <div>
                    <h3 className="text-xl font-bold text-white tracking-wide">Priya Sharma</h3>
                    <p className="text-sm text-blue-300 font-medium">Senior Machine Learning Engineer</p>
                  </div>
                </div>

                {/* Body Paragraph */}
                <div className="space-y-2">
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Highly motivated AI specialist with over 7 years of experience in developing scalable machine learning models. Strong expertise in Python, TensorFlow, and AWS.
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2">
                    {['Python', 'TensorFlow', 'NLP', 'AWS'].map((skill, i) => (
                      <span key={i} className="px-2 py-1 bg-white/10 rounded-full text-xs text-slate-300 border border-white/5">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Overlay AI Analysis (Prominent) */}
              <div className="absolute bottom-0 left-0 right-0 bg-slate-950/95 backdrop-blur-xl border-t-2 border-[var(--color-success-green)]/50 p-5 flex justify-between items-center z-40 shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
                <div>
                  <p className="text-sm text-[var(--color-success-green)] mb-1 uppercase tracking-widest font-extrabold flex items-center gap-2">
                    <Brain className="w-4 h-4" />
                    AI Resume Analyzer
                  </p>
                  <motion.p 
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}
                    className="text-4xl font-black text-white drop-shadow-[0_0_15px_rgba(16,185,129,0.6)]"
                  >
                    98%
                  </motion.p>
                </div>
                <motion.div 
                  animate={{ rotate: 360 }} 
                  transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                  className="h-14 w-14 rounded-full border-2 border-dashed border-[var(--color-success-green)] flex items-center justify-center bg-[var(--color-success-green)]/20 shadow-[0_0_20px_rgba(16,185,129,0.5)]"
                >
                  <Target className="h-7 w-7 text-white" />
                </motion.div>
              </div>
            </Card>
          </div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="py-20 border-y border-white/5 bg-black/20 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { label: "Resumes Screened", value: `${resumes.toLocaleString()}+`, icon: FileText },
            { label: "Accuracy Rate", value: `${accuracy}%`, icon: Target },
            { label: "Companies Trust Us", value: `${companies}+`, icon: Brain },
          ].map((stat, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <div className="mx-auto w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mb-4">
                <stat.icon className="h-6 w-6 text-[var(--color-neon-cyan)]" />
              </div>
              <h3 className="text-4xl font-bold mb-2">{stat.value}</h3>
              <p className="text-gray-400">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-4">Powerful Features</h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">Our AI doesn't just read keywords, it understands context.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { title: "Smart JD Matching", desc: "Cosine similarity algorithms to find the perfect contextual match.", icon: Target },
            { title: "Category Prediction", desc: "Machine learning models classify candidates into best-suited roles.", icon: Brain },
            { title: "Skill Gap Analysis", desc: "Instantly identify which required skills are missing from the resume.", icon: FileSearch },
          ].map((feature, i) => (
            <Card key={i} className="group hover:border-[var(--color-violet)]/50 transition-colors">
              <feature.icon className="h-10 w-10 text-[var(--color-electric-blue)] mb-6 group-hover:scale-110 group-hover:-rotate-12 transition-transform" />
              <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
              <p className="text-gray-400">{feature.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24 px-6 max-w-7xl mx-auto border-t border-white/5">
        <h2 className="text-3xl md:text-5xl font-bold text-center mb-16">How It Works</h2>
        <div className="relative">
          {/* Animated line (simplified for desktop) */}
          <div className="absolute top-1/2 left-0 w-full h-1 bg-gradient-to-r from-[var(--color-electric-blue)] to-[var(--color-violet)] hidden md:block transform -translate-y-1/2 opacity-30" />
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: 1, title: "Upload Resume", icon: UploadCloud },
              { step: 2, title: "AI Analyzes", icon: Brain },
              { step: 3, title: "Get Match Score", icon: Target },
              { step: 4, title: "See Recommendations", icon: CheckCircle },
            ].map((step, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className="relative z-10 flex flex-col items-center text-center"
              >
                <div className="w-16 h-16 rounded-full bg-navy border-2 border-[var(--color-electric-blue)] flex items-center justify-center mb-4 glass-card">
                  <step.icon className="h-6 w-6 text-white" />
                </div>
                <h4 className="font-bold mb-2">Step {step.step}</h4>
                <p className="text-gray-400">{step.title}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 text-center text-gray-500 border-t border-white/5">
        <p>© 2026 AI Recruitment Platform. All rights reserved.</p>
      </footer>

      {/* Demo Modal */}
      <AnimatePresence>
        {showDemo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowDemo(false)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
            />
            
            {/* Modal Content */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row"
            >
              <button 
                onClick={() => setShowDemo(false)}
                className="absolute top-4 right-4 z-10 p-2 bg-slate-800/50 hover:bg-slate-800 rounded-full text-slate-300 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Left Side: Video Placeholder */}
              <div className="w-full md:w-3/5 bg-slate-950 flex flex-col justify-center relative aspect-video md:aspect-auto border-b md:border-b-0 md:border-r border-slate-800 overflow-hidden">
                <video 
                  className="absolute inset-0 w-full h-full object-cover opacity-60"
                  autoPlay 
                  loop 
                  muted 
                  playsInline
                >
                  <source src="https://cdn.pixabay.com/video/2020/05/25/40141-424707834_large.mp4" type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/20 to-transparent" />
                <div className="relative z-10 flex flex-col items-center justify-center h-full p-8 text-center">
                  <div className="w-16 h-16 rounded-full bg-blue-500/20 backdrop-blur-md flex items-center justify-center mb-4 border border-blue-500/30">
                    <Brain className="w-8 h-8 text-blue-400 animate-pulse" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2 drop-shadow-lg">AI Platform Overview</h3>
                  <p className="text-slate-300 drop-shadow-md">Follow the instructions to start hiring smarter.</p>
                </div>
              </div>

              {/* Right Side: Beginners Explanation & Detailed Instructions */}
              <div className="w-full md:w-2/5 p-8 flex flex-col justify-center bg-slate-900/50">
                <h3 className="text-2xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-violet-400">
                  Platform Instructions
                </h3>
                
                <div className="space-y-5 overflow-y-auto max-h-[350px] pr-2 custom-scrollbar">
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold shrink-0">1</div>
                    <div>
                      <h4 className="font-semibold text-slate-200">Go to Dashboard</h4>
                      <p className="text-sm text-slate-400 mt-1">Click 'Get Started Now' to access the main dashboard.</p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold shrink-0">2</div>
                    <div>
                      <h4 className="font-semibold text-slate-200">Upload Documents</h4>
                      <p className="text-sm text-slate-400 mt-1">Upload your Resume (PDF/DOCX) and paste the target Job Description.</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-violet-500/20 text-violet-400 flex items-center justify-center font-bold shrink-0">3</div>
                    <div>
                      <h4 className="font-semibold text-slate-200">Review AI Analysis</h4>
                      <p className="text-sm text-slate-400 mt-1">Our NLP engine extracts skills, provides a match %, and identifies missing keywords.</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-fuchsia-500/20 text-fuchsia-400 flex items-center justify-center font-bold shrink-0">4</div>
                    <div>
                      <h4 className="font-semibold text-slate-200">Take Mock Interview</h4>
                      <p className="text-sm text-slate-400 mt-1">Practice with our AI interviewer. It asks role-specific technical questions.</p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold shrink-0">5</div>
                    <div>
                      <h4 className="font-semibold text-slate-200">Get Final Report</h4>
                      <p className="text-sm text-slate-400 mt-1">Download your comprehensive PDF report with your AI Readiness Score.</p>
                    </div>
                  </div>
                </div>
                
                <button 
                  onClick={() => { setShowDemo(false); navigate('/dashboard'); }}
                  className="mt-6 w-full py-3 bg-gradient-to-r from-blue-600 to-violet-600 rounded-xl font-bold hover:shadow-lg hover:shadow-blue-500/25 transition-all text-white shrink-0"
                >
                  Get Started Now
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

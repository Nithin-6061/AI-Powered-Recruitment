import React, { useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Check, X, ChevronDown, ChevronUp, Briefcase } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ProgressRing } from '../components/ui/ProgressRing';

const mockChartData = [
  { subject: 'Technical', A: 120, B: 110, fullMark: 150 },
  { subject: 'Communication', A: 98, B: 130, fullMark: 150 },
  { subject: 'Experience', A: 86, B: 130, fullMark: 150 },
  { subject: 'Education', A: 99, B: 100, fullMark: 150 },
  { subject: 'Keywords', A: 85, B: 90, fullMark: 150 },
];

export function ResultsPage() {
  const [expandedSuggestion, setExpandedSuggestion] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const atsResult = location.state?.atsResult || { 
    score: 78, 
    breakdown: { impact: 70, brevity: 85, style: 80 }, 
    feedback: ["No resume provided. Upload a document for real analysis."] 
  };
  const atsScore = atsResult.score;

  const handleDownload = () => {
    window.print();
  };

  return (
    <div className="min-h-screen pt-24 px-6 pb-12 print:pt-0 print:px-0 print:pb-0">
      <div className="max-w-6xl mx-auto space-y-8 p-4 rounded-3xl">
        
        {/* Header & Match Score */}
        <div className="flex flex-col md:flex-row items-center gap-8 justify-between">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-3xl font-bold mb-2">Analysis Results</h1>
            <p className="text-gray-400">Review the comprehensive breakdown of the candidate's fit.</p>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }} 
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col sm:flex-row items-center gap-6 bg-white/5 p-4 rounded-3xl backdrop-blur-sm border border-white/10"
          >
            <div className="flex items-center gap-4 sm:pr-6 sm:border-r border-white/10">
              <div className="text-right">
                <p className="text-sm text-gray-400">Genuine</p>
                <p className="font-semibold text-blue-400">ATS Score</p>
              </div>
              <ProgressRing radius={35} stroke={5} progress={atsScore} color="var(--color-electric-blue)">
                <span className="text-lg font-bold">{atsScore}%</span>
              </ProgressRing>
            </div>
            
            <div className="flex items-center gap-4 sm:pl-2">
              <div className="text-right">
                <p className="text-sm text-gray-400">Match Score with</p>
                <p className="font-semibold">Job Description</p>
              </div>
              <ProgressRing radius={45} stroke={6} progress={87}>
                <span className="text-2xl font-bold">87%</span>
              </ProgressRing>
            </div>
          </motion.div>
        </div>


        {/* --- Enhancv Style ATS Breakdown --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="md:col-span-3">
            <Card className="bg-slate-900 border-white/5">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Check className="text-[var(--color-success-green)]" /> ATS Resume Analysis
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {[
                  { label: "Impact", score: atsResult.breakdown?.impact || 0, color: "var(--color-neon-cyan)" },
                  { label: "Brevity", score: atsResult.breakdown?.brevity || 0, color: "var(--color-electric-blue)" },
                  { label: "Style", score: atsResult.breakdown?.style || 0, color: "var(--color-violet)" },
                ].map((item, idx) => (
                  <div key={idx} className="bg-black/30 rounded-2xl p-6 flex flex-col items-center justify-center border border-white/5 relative overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-1" style={{ backgroundColor: item.color, opacity: 0.5 }} />
                    <ProgressRing radius={35} stroke={4} progress={item.score} color={item.color}>
                      <span className="text-lg font-bold">{item.score}</span>
                    </ProgressRing>
                    <p className="mt-4 text-sm font-semibold text-slate-300 tracking-wider uppercase">{item.label}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold text-slate-300">Detailed Feedback</h3>
                <div className="grid grid-cols-1 gap-3">
                  {atsResult.feedback?.map((fb, idx) => {
                    const isWarning = fb.includes("too short") || fb.includes("too long") || fb.includes("No") || fb.includes("Very few") || fb.includes("Critical");
                    return (
                      <div key={idx} className={`p-4 rounded-xl text-sm flex gap-3 ${isWarning ? 'bg-red-500/10 text-red-200 border border-red-500/20' : 'bg-[var(--color-success-green)]/10 text-emerald-200 border border-[var(--color-success-green)]/20'}`}>
                        {isWarning ? <X className="w-5 h-5 text-red-400 shrink-0" /> : <Check className="w-5 h-5 text-emerald-400 shrink-0" />}
                        <p>{fb}</p>
                      </div>
                    )
                  })}
                </div>
              </div>
            </Card>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Category Prediction */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="md:col-span-1"
          >
            <Card className="h-full">
              <h2 className="font-bold mb-4 flex items-center gap-2">
                <Briefcase className="text-[var(--color-violet)] h-5 w-5" /> Best Suited Role
              </h2>
              
              <div className="space-y-4">
                {[
                  { role: 'Data Scientist', score: 87, color: 'bg-[var(--color-success-green)]' },
                  { role: 'ML Engineer', score: 72, color: 'bg-[var(--color-electric-blue)]' },
                  { role: 'Data Analyst', score: 65, color: 'bg-[var(--color-violet)]' }
                ].map((item, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1">
                      <span>{item.role}</span>
                      <span className="text-gray-400">{item.score}%</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }} animate={{ width: `${item.score}%` }}
                        transition={{ duration: 1, delay: 0.5 + (i * 0.2) }}
                        className={`h-full ${item.color}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>

          {/* Radar Chart */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="md:col-span-2"
          >
            <Card className="h-full min-h-[300px] flex flex-col items-center justify-center">
              <h2 className="font-bold mb-2 absolute top-6 left-6">Skill Alignment</h2>
              <div className="w-full mt-10 overflow-x-auto flex justify-center">
                <div style={{ minWidth: '450px', height: '350px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius={110} data={mockChartData}>
                      <PolarGrid stroke="rgba(255,255,255,0.15)" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.9)', fontSize: 13 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 150]} tick={false} axisLine={false} />
                    <Radar name="Candidate" dataKey="A" stroke="var(--color-neon-cyan)" fill="var(--color-neon-cyan)" fillOpacity={0.3} />
                    <Radar name="JD Req" dataKey="B" stroke="var(--color-violet)" fill="var(--color-violet)" fillOpacity={0.3} />
                  </RadarChart>
                </ResponsiveContainer>
                </div>
              </div>
              <div className="flex gap-4 text-xs mt-2">
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-[var(--color-neon-cyan)] opacity-60"></span> Candidate</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-[var(--color-violet)] opacity-60"></span> JD Req</span>
              </div>
            </Card>
          </motion.div>
        </div>

        {/* Suitable Companies */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card>
            <h2 className="font-bold mb-4">Recommended Company Types</h2>
            <div className="flex flex-wrap gap-3">
              {['Tech Giants (FAANG)', 'Fintech Startups', 'AI Research Labs', 'E-Commerce Platforms'].map((company, i) => (
                <motion.span 
                  key={i}
                  initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.6 + (i * 0.1) }}
                  className="px-4 py-2 rounded-full text-sm border border-[var(--color-electric-blue)]/40 bg-[var(--color-electric-blue)]/10 text-[var(--color-electric-blue)]"
                >
                  {company}
                </motion.span>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Skills Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
            <Card className="h-full border-t-4 border-t-[var(--color-success-green)]">
              <h2 className="font-bold mb-4 flex items-center gap-2">
                <Check className="text-[var(--color-success-green)]" /> Matched Skills
              </h2>
              <ul className="space-y-3">
                {['Python', 'Machine Learning', 'SQL', 'Data Visualization', 'TensorFlow'].map((skill, i) => (
                  <motion.li 
                    key={i}
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.8 + (i * 0.1) }}
                    className="flex items-center gap-2 bg-white/5 p-2 rounded-lg"
                  >
                    <div className="w-6 h-6 rounded-full bg-[var(--color-success-green)]/20 flex items-center justify-center flex-shrink-0">
                      <Check className="h-3 w-3 text-[var(--color-success-green)]" />
                    </div>
                    <span>{skill}</span>
                  </motion.li>
                ))}
              </ul>
            </Card>
          </motion.div>
          
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}>
            <Card className="h-full border-t-4 border-t-[var(--color-warning-amber)]">
              <h2 className="font-bold mb-4 flex items-center gap-2">
                <X className="text-[var(--color-warning-amber)]" /> Missing Skills
              </h2>
              <ul className="space-y-3">
                {['AWS SageMaker', 'PySpark', 'Kubernetes'].map((skill, i) => (
                  <motion.li 
                    key={i}
                    initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1 + (i * 0.1) }}
                    className="flex items-center gap-2 bg-white/5 p-2 rounded-lg"
                  >
                    <div className="w-6 h-6 rounded-full bg-[var(--color-warning-amber)]/20 flex items-center justify-center flex-shrink-0">
                      <X className="h-3 w-3 text-[var(--color-warning-amber)]" />
                    </div>
                    <span>{skill}</span>
                  </motion.li>
                ))}
              </ul>
            </Card>
          </motion.div>
        </div>

        {/* Improvement Suggestions */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
          <h2 className="text-xl font-bold mb-4">Improvement Suggestions</h2>
          <div className="space-y-4">
            {[
              { title: 'Add Cloud Experience Keywords', desc: 'The JD heavily emphasizes AWS. Consider adding details about your experience deploying models to any cloud infrastructure.' },
              { title: 'Highlight Big Data Tools', desc: 'Although you have Python/SQL, adding context around handling large datasets (even conceptually if not PySpark) would boost your score.' },
              { title: 'Include Containerization Experience', desc: 'Since Kubernetes is a missing skill, try to include any experience you have with Docker or containerizing applications, even for personal projects, as it bridges the gap.' },
              { title: 'Quantify Business Impact', desc: 'Your resume lists responsibilities, but ATS systems and recruiters look for metrics. Try adding numbers (e.g., "improved model accuracy by 15%" or "reduced query time by 20%").' },
              { title: 'Showcase End-to-End Deployment', desc: 'To target ML Engineer roles, mention any experience or certifications related to AWS SageMaker or deploying models into production environments.' }
            ].map((sug, i) => (
              <Card 
                key={i} 
                className="cursor-pointer hover:bg-white/5 transition-colors"
                onClick={() => setExpandedSuggestion(expandedSuggestion === i ? null : i)}
              >
                <div className="flex justify-between items-center">
                  <h3 className="font-medium text-lg">{sug.title}</h3>
                  {expandedSuggestion === i ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                </div>
                <AnimatePresence>
                  {expandedSuggestion === i && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }} 
                      animate={{ height: 'auto', opacity: 1 }} 
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <p className="mt-4 text-gray-400 border-t border-white/10 pt-4">{sug.desc}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            ))}
          </div>
        </motion.div>

        {/* Download & Actions */}
        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
          className="flex justify-center gap-4 py-8 print:hidden"
        >
          <Button onClick={handleDownload} className="px-8 py-4 text-lg rounded-full">
            Download Full Report
            <Download className="ml-2 h-5 w-5" />
          </Button>
          <Button 
            onClick={() => navigate('/mock-interview/setup', { state: { category: 'Data Scientist', resumeScore: 78 } })} 
            className="px-8 py-4 text-lg rounded-full bg-blue-600 hover:bg-blue-500"
          >
            Start Mock Interview
            <Briefcase className="ml-2 h-5 w-5" />
          </Button>
        </motion.div>

      </div>
    </div>
  );
}

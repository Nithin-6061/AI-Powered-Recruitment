import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';
import { Download, ChevronDown, CheckCircle, AlertTriangle, ArrowRight } from 'lucide-react';

export const MockInterviewReport = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { report, error } = location.state || {};

  if (error || !report) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6">
        <AlertTriangle className="w-16 h-16 text-red-500 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Failed to generate report</h2>
        <p className="text-slate-400 mb-6">There was an error processing your interview data.</p>
        <button onClick={() => navigate('/')} className="px-6 py-2 bg-slate-800 rounded-lg hover:bg-slate-700">
          Go Home
        </button>
      </div>
    );
  }

  const { final_score, metrics, question_breakdown } = report;

  // Prepare data for Radar Chart
  const radarData = [
    { subject: 'Technical', A: metrics.technical_knowledge, fullMark: 100 },
    { subject: 'Confidence', A: metrics.confidence, fullMark: 100 },
    { subject: 'Communication', A: metrics.communication, fullMark: 100 },
    { subject: 'Resume Match', A: metrics.resume_match, fullMark: 100 },
    { subject: 'Overall', A: final_score, fullMark: 100 },
  ];

  // Colors based on score
  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getScoreBg = (score) => {
    if (score >= 80) return 'bg-emerald-400';
    if (score >= 60) return 'bg-yellow-400';
    return 'bg-red-400';
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 lg:p-12 relative overflow-hidden">
      {/* Background elements */}
      <div className="fixed top-0 left-1/4 w-[600px] h-[600px] bg-blue-900/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-[500px] h-[500px] bg-violet-900/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
          <div>
            <h1 className="text-4xl font-bold mb-2">Interview Results</h1>
            <p className="text-slate-400">Detailed analysis of your AI mock interview.</p>
          </div>
          <button 
            onClick={() => window.print()}
            className="flex items-center gap-2 px-6 py-3 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors border border-slate-700 print:hidden"
          >
            <Download className="w-5 h-5" />
            Download PDF Report
          </button>
        </header>

        {/* Top Stats Grid */}
        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          
          {/* Final Score Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-1 bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 flex flex-col items-center justify-center relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-violet-500/10" />
            <h3 className="text-xl text-slate-300 mb-6 font-medium relative z-10">AI Readiness Score</h3>
            
            <div className="relative w-48 h-48 flex items-center justify-center z-10">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="#1e293b" strokeWidth="8" />
                <motion.circle 
                  cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="8"
                  strokeDasharray={`${(final_score / 100) * 283} 283`}
                  className={`${getScoreColor(final_score)} drop-shadow-lg`}
                  initial={{ strokeDasharray: "0 283" }}
                  animate={{ strokeDasharray: `${(final_score / 100) * 283} 283` }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-5xl font-bold">{final_score}</span>
                <span className="text-sm text-slate-400">/ 100</span>
              </div>
            </div>
            <p className="mt-6 text-center text-slate-400 max-w-[80%] relative z-10">
              {final_score >= 80 ? "Excellent performance! You're ready for the real interview." : 
               final_score >= 60 ? "Good effort. Review the feedback below to improve." : 
               "Needs significant improvement. Practice more technical concepts."}
            </p>
          </motion.div>

          {/* Radar Chart Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="lg:col-span-2 bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-8"
          >
            <h3 className="text-xl font-semibold mb-6">Performance Breakdown</h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                  <PolarGrid stroke="#334155" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 14 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar name="Score" dataKey="A" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.4} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

        </div>

        {/* Detailed Question Breakdown */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-8"
        >
          <h3 className="text-2xl font-semibold mb-8">Question Analysis</h3>
          
          <div className="space-y-6">
            {question_breakdown.map((q, idx) => (
              <div key={idx} className="bg-slate-950 rounded-2xl border border-slate-800 p-6 overflow-hidden relative">
                {/* Score indicator bar on left */}
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${getScoreBg(q.relevance_score)}`} />
                
                <div className="flex flex-col md:flex-row justify-between gap-6 mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                        <h4 className="text-lg font-medium text-slate-200">Q{idx + 1}: {q.question}</h4>
                        {q.isCorrect !== undefined && (
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${q.isCorrect ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'}`}>
                                {q.isCorrect ? 'Correct' : 'Wrong'}
                            </span>
                        )}
                    </div>
                    {q.transcript && (
                        <div className="bg-black/20 rounded p-3 mb-3 border border-white/5">
                            <span className="text-xs text-slate-500 uppercase tracking-wider block mb-1">Your Answer:</span>
                            <p className="text-slate-300 italic">"{q.transcript}"</p>
                        </div>
                    )}
                    <p className={`text-sm ${q.isCorrect === false ? 'text-red-400/80' : 'text-emerald-400/80'}`}>
                        <span className="font-semibold">Analysis: </span> {q.feedback}
                    </p>
                  </div>
                  
                  {/* Mini score badges */}
                  <div className="flex gap-4 items-start shrink-0">
                    <div className="text-center">
                      <div className={`text-xl font-bold ${getScoreColor(q.relevance_score)}`}>{q.relevance_score}</div>
                      <div className="text-xs text-slate-500 uppercase tracking-wider">Tech</div>
                    </div>
                    <div className="text-center">
                      <div className={`text-xl font-bold ${getScoreColor(q.confidence_score)}`}>{q.confidence_score}</div>
                      <div className="text-xs text-slate-500 uppercase tracking-wider">Conf</div>
                    </div>
                    <div className="text-center">
                      <div className={`text-xl font-bold ${getScoreColor(q.clarity_score)}`}>{q.clarity_score}</div>
                      <div className="text-xs text-slate-500 uppercase tracking-wider">Clear</div>
                    </div>
                  </div>
                </div>

                {/* Missing Keywords (if any) */}
                {q.missing_keywords && q.missing_keywords.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-slate-800">
                    <span className="text-sm text-slate-400 mr-3">Missed concepts:</span>
                    <div className="inline-flex flex-wrap gap-2">
                      {q.missing_keywords.map((kw, kIdx) => (
                        <span key={kIdx} className="bg-red-500/10 text-red-400 text-xs px-2 py-1 rounded border border-red-500/20">
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
          
          <div className="mt-10 flex justify-center">
            <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-blue-600 to-violet-600 rounded-xl font-bold hover:shadow-lg hover:shadow-blue-500/25 transition-all print:hidden">
              Return to Dashboard
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

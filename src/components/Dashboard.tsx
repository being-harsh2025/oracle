import React, { useState } from 'react';
import { 
  BrainCircuit, 
  TrendingUp, 
  Target, 
  ArrowUpRight, 
  ChevronRight,
  Code2,
  Database,
  Cpu,
  ShieldCheck,
  Eye,
  FileDown,
  Compass,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  Radar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

const skillData = [
  { subject: 'Backend', A: 120, fullMark: 150 },
  { subject: 'Frontend', A: 98, fullMark: 150 },
  { subject: 'DevOps', A: 86, fullMark: 150 },
  { subject: 'Security', A: 99, fullMark: 150 },
  { subject: 'System Design', A: 85, fullMark: 150 },
  { subject: 'Cloud', A: 65, fullMark: 150 },
];

const jobs = [
  { company: 'Stripe', role: 'Staff Engineer', match: 98, salary: '₹24L - ₹31L', location: 'Remote' },
  { company: 'OpenAI', role: 'Applied AI Engineer', match: 94, salary: '₹28L - ₹40L', location: 'SF / Remote' },
  { company: 'Anthropic', role: 'Systems Architect', match: 91, salary: '₹25L - ₹35L', location: 'London / Remote' },
];

interface DashboardProps {
  setActiveTab: (tab: string) => void;
}

export function Dashboard({ setActiveTab }: DashboardProps) {
  const [downloading, setDownloading] = useState(false);
  const [downloadComplete, setDownloadComplete] = useState(false);

  const handleDownload = () => {
    setDownloading(true);
    // Simulate report generation
    setTimeout(() => {
      setDownloading(false);
      setDownloadComplete(true);
      setTimeout(() => setDownloadComplete(false), 3000);
    }, 2000);
  };

  return (
    <div className="p-4 sm:p-8 space-y-6 sm:space-y-8 max-w-7xl mx-auto">
      {/* Toast Notification for Download */}
      <AnimatePresence>
        {(downloading || downloadComplete) && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-4 sm:right-8 z-[100] glass px-4 sm:px-6 py-3 rounded-2xl flex items-center gap-3 border border-primary/20 shadow-2xl max-w-[calc(100vw-32px)]"
          >
            {downloading ? (
              <>
                <Loader2 className="w-4 h-4 text-primary animate-spin shrink-0" />
                <span className="text-xs sm:text-sm font-medium">Generating Technical DNA Report...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                <span className="text-xs sm:text-sm font-medium">Report Downloaded Successfully</span>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 glass rounded-3xl p-6 sm:p-8 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-4 sm:p-8">
            <BrainCircuit className="w-8 h-8 sm:w-12 sm:h-12 text-primary/20" />
          </div>
          <div className="relative z-10">
            <h2 className="text-2xl sm:text-3xl font-display font-bold mb-4">Executive Summary</h2>
            <p className="text-sm sm:text-base text-white/60 leading-relaxed max-w-xl mb-6">
              Your technical trajectory is currently <span className="text-primary font-bold">accelerating</span>. 
              Based on recent contributions to <span className="text-secondary font-bold">distributed systems</span>, 
              you are 14% closer to Staff Engineer benchmarks than last quarter.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <button 
                onClick={() => setActiveTab('career')}
                className="w-full sm:w-auto px-6 py-3 bg-primary rounded-xl font-bold text-sm hover:bg-primary/90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20 active:scale-95"
              >
                <Eye className="w-4 h-4" />
                View Strategy
              </button>
              <button 
                onClick={handleDownload}
                disabled={downloading}
                className="w-full sm:w-auto px-6 py-3 bg-white/5 hover:bg-white/10 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 border border-white/5 disabled:opacity-50 active:scale-95"
              >
                <FileDown className="w-4 h-4" />
                Download DNA Report
              </button>
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-center text-center relative"
        >
          <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full border-8 border-white/5 flex items-center justify-center relative">
            <svg className="absolute inset-0 w-full h-full -rotate-90">
              <circle 
                cx="64" cy="64" r="56" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="8" 
                className="text-primary lg:hidden"
                strokeDasharray="351"
                strokeDashoffset="63"
              />
              <circle 
                cx="80" cy="80" r="72" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="8" 
                className="text-primary hidden lg:block"
                strokeDasharray="452"
                strokeDashoffset="81"
              />
            </svg>
            <div className="text-center">
              <span className="text-4xl sm:text-5xl font-display font-bold">82</span>
              <p className="text-[8px] sm:text-[10px] text-white/40 font-bold uppercase tracking-widest mt-1">Oracle Score</p>
            </div>
          </div>
          <h3 className="text-lg sm:text-xl font-bold mt-6">Career Readiness</h3>
          <p className="text-xs sm:text-sm text-white/40 mt-2">Top 4% of Senior Engineers</p>
        </motion.div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Strategic Bridge */}
        <div className="lg:col-span-2 space-y-6 sm:space-y-8">
          <section className="glass rounded-3xl p-6 sm:p-8">
            <div className="flex items-center justify-between mb-6 sm:mb-8">
              <h3 className="text-lg sm:text-xl font-bold flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Strategic Bridge
              </h3>
              <button 
                onClick={() => setActiveTab('career')}
                className="text-xs sm:text-sm text-primary font-bold flex items-center gap-1 hover:underline"
              >
                Full Roadmap <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-white/5" />
              <div className="space-y-8 sm:space-y-10 relative">
                {[
                  { title: 'Senior Software Engineer', status: 'Current', date: 'Present' },
                  { title: 'Staff Engineer (L6)', status: 'Target', date: 'Q4 2026', active: true },
                  { title: 'Principal Architect', status: 'Projected', date: '2028' }
                ].map((step, i) => (
                  <div key={i} className="flex items-start gap-6 sm:gap-8">
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center z-10 shrink-0",
                      step.active ? "oracle-gradient" : "bg-card border border-white/10"
                    )}>
                      <div className="w-2 h-2 rounded-full bg-white" />
                    </div>
                    <div>
                      <h4 className={cn("text-sm sm:text-base font-bold", step.active ? "text-white" : "text-white/60")}>{step.title}</h4>
                      <p className="text-[10px] sm:text-xs text-white/40 mt-1">{step.status} • {step.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            <div className="glass rounded-3xl p-6">
              <h4 className="text-xs sm:text-sm font-bold text-white/40 uppercase tracking-wider mb-6">Skill Equilibrium</h4>
              <div className="h-48 sm:h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="70%" data={skillData}>
                    <PolarGrid stroke="rgba(255,255,255,0.05)" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 8 }} />
                    <Radar
                      name="Skills"
                      dataKey="A"
                      stroke="#3B82F6"
                      fill="#3B82F6"
                      fillOpacity={0.3}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass rounded-3xl p-6 space-y-6">
              <h4 className="text-xs sm:text-sm font-bold text-white/40 uppercase tracking-wider mb-4">Proficiency Mapping</h4>
              {[
                { label: 'Distributed Systems', value: 92, color: 'bg-primary' },
                { label: 'Cloud Architecture', value: 78, color: 'bg-secondary' },
                { label: 'AI Integration', value: 45, color: 'bg-accent' },
                { label: 'Security Protocols', value: 88, color: 'bg-primary' },
              ].map((skill, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex justify-between text-[10px] sm:text-xs font-bold">
                    <span>{skill.label}</span>
                    <span className="text-white/40">{skill.value}%</span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${skill.value}%` }}
                      className={cn("h-full rounded-full", skill.color)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* High Match Roles */}
        <section className="glass rounded-3xl p-6 sm:p-8 flex flex-col">
          <div className="flex items-center justify-between mb-6 sm:mb-8">
            <h3 className="text-lg sm:text-xl font-bold flex items-center gap-2">
              <Target className="w-5 h-5 text-accent" />
              High-Match Roles
            </h3>
          </div>
          
          <div className="space-y-4 flex-1">
            {jobs.map((job, i) => (
              <div 
                key={i} 
                onClick={() => setActiveTab('market')}
                className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/5 hover:border-primary/30 transition-all group cursor-pointer active:scale-[0.98]"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="min-w-0">
                    <h4 className="text-sm sm:text-base font-bold group-hover:text-primary transition-colors truncate">{job.role}</h4>
                    <p className="text-[10px] sm:text-xs text-white/40 mt-1 truncate">{job.company} • {job.location}</p>
                  </div>
                  <div className="px-2 py-1 rounded bg-accent/10 text-accent text-[8px] sm:text-[10px] font-bold shrink-0">
                    {job.match}% MATCH
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] sm:text-xs font-medium text-white/60">{job.salary}</span>
                  <ArrowUpRight className="w-4 h-4 text-white/20 group-hover:text-primary transition-colors" />
                </div>
              </div>
            ))}
          </div>

          <button 
            onClick={() => setActiveTab('market')}
            className="w-full py-4 mt-6 sm:mt-8 bg-white/5 hover:bg-white/10 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2 border border-white/5 group active:scale-95"
          >
            <Compass className="w-4 h-4 text-primary group-hover:rotate-45 transition-transform" />
            Explore All opportunities
          </button>
        </section>
      </div>
    </div>
  );
}

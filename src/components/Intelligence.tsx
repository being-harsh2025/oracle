import React, { useMemo } from 'react';
import { 
  Dna, 
  Code2, 
  Database, 
  Cpu, 
  ShieldCheck, 
  GitBranch, 
  Activity,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Lock,
  Sparkles
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { useData } from '../DataContext';

export function Intelligence({ setActiveTab }: { setActiveTab?: (tab: string) => void }) {
  const { data } = useData();
  const { resumeData, githubData, skillGapData, careerPathData } = data;

  const hasAnyData = resumeData || githubData || skillGapData || careerPathData;

  const oracleScore = useMemo(() => {
    let score = 0;
    let count = 0;

    if (resumeData?.atsScore) {
      score += resumeData.atsScore;
      count++;
    }
    if (githubData?.profileStrength) {
      score += githubData.profileStrength;
      count++;
    }
    if (skillGapData?.matchRate) {
      score += skillGapData.matchRate;
      count++;
    }

    return count > 0 ? (score / count).toFixed(1) : "0.0";
  }, [resumeData, githubData, skillGapData]);

  const heatmapData = useMemo(() => {
    // Generate a heatmap that looks more "active" if githubData has contributions
    const contributionCount = parseInt(githubData?.stats?.contributions?.replace(/[^0-9]/g, '') || '0');
    const baseActivity = contributionCount > 0 ? Math.min(contributionCount / 100, 3) : 0.5;
    
    return Array.from({ length: 52 }, () => 
      Array.from({ length: 7 }, () => {
        const rand = Math.random();
        if (rand < 0.1) return 0;
        if (rand < 0.4) return Math.floor(Math.random() * 2) + Math.floor(baseActivity);
        return Math.min(Math.floor(Math.random() * 3) + Math.floor(baseActivity), 4);
      })
    );
  }, [githubData]);

  if (!hasAnyData) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-8">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl w-full glass rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-secondary to-accent" />
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl oracle-gradient mx-auto mb-8 flex items-center justify-center shadow-2xl shadow-primary/20">
            <Lock className="w-10 h-10 sm:w-12 sm:h-12 text-white" />
          </div>
          <h2 className="text-2xl sm:text-4xl font-display font-bold mb-4">Intelligence Locked</h2>
          <p className="text-white/60 text-sm sm:text-lg mb-8 leading-relaxed">
            The Oracle requires technical data to synthesize your Technical DNA. 
            Complete at least one analysis to unlock deep-level insights.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-left flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-primary shrink-0 mt-1" />
              <div>
                <h4 className="text-sm font-bold">Predictive Analytics</h4>
                <p className="text-xs text-white/40 mt-1">AI-driven career trajectory mapping.</p>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-left flex items-start gap-3">
              <TrendingUp className="w-5 h-5 text-secondary shrink-0 mt-1" />
              <div>
                <h4 className="text-sm font-bold">Market Benchmarking</h4>
                <p className="text-xs text-white/40 mt-1">Real-time comparison with top 1% engineers.</p>
              </div>
            </div>
          </div>
          <button 
            onClick={() => setActiveTab?.('resume')}
            className="w-full py-4 bg-primary rounded-2xl font-bold text-sm shadow-lg shadow-primary/20 hover:scale-[1.02] transition-all"
          >
            Start with Resume Analysis
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-8 space-y-6 sm:space-y-8 max-w-7xl mx-auto pb-24 sm:pb-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-display font-bold">Technical DNA Analysis</h2>
          <p className="text-white/40 mt-2 text-sm sm:text-base">Deep-level intelligence extracted from your repositories and contributions.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button className="flex-1 sm:flex-none px-4 py-2 glass rounded-xl text-sm font-bold hover:bg-white/10 transition-colors">Sync GitHub</button>
          <button className="flex-1 sm:flex-none px-4 py-2 bg-primary rounded-xl text-sm font-bold hover:bg-primary/90 transition-colors">DNA Deep Scan</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Heatmap Section */}
        <section className="lg:col-span-3 glass rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 sm:mb-8 gap-4">
            <h3 className="text-lg sm:text-xl font-bold flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Contribution Velocity
            </h3>
            <div className="flex items-center gap-2 text-[10px] sm:text-xs font-bold text-white/40">
              <span>Less</span>
              <div className="flex gap-1">
                {[0, 1, 2, 3, 4].map(v => (
                  <div key={v} className={cn(
                    "w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-sm",
                    v === 0 ? "bg-white/5" : 
                    v === 1 ? "bg-primary/20" : 
                    v === 2 ? "bg-primary/40" : 
                    v === 3 ? "bg-primary/70" : "bg-primary"
                  )} />
                ))}
              </div>
              <span>More</span>
            </div>
          </div>
          
          <div className="flex gap-1 overflow-x-auto pb-4 scrollbar-hide">
            {heatmapData.map((week, i) => (
              <div key={i} className="flex flex-col gap-1 shrink-0">
                {week.map((day, j) => (
                  <div 
                    key={j} 
                    className={cn(
                      "w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-sm transition-all hover:scale-125 cursor-pointer",
                      day === 0 ? "bg-white/5" : 
                      day === 1 ? "bg-primary/20" : 
                      day === 2 ? "bg-primary/40" : 
                      day === 3 ? "bg-primary/70" : "bg-primary"
                    )}
                  />
                ))}
              </div>
            ))}
          </div>
        </section>

        {/* Oracle Score Breakdown */}
        <section className="glass rounded-3xl p-6 sm:p-8 space-y-6 sm:space-y-8">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24 rounded-full oracle-gradient p-1 mb-4">
              <div className="w-full h-full rounded-full bg-background flex items-center justify-center">
                <span className="text-2xl sm:text-3xl font-display font-bold">{oracleScore}</span>
              </div>
            </div>
            <h3 className="text-lg sm:text-xl font-bold">Oracle Score</h3>
            <p className="text-[10px] sm:text-xs text-white/40 uppercase tracking-widest mt-1">Technical Excellence</p>
          </div>

          <div className="space-y-4 sm:space-y-6">
            {[
              { label: 'Maintainability', value: 98, color: 'bg-accent' },
              { label: 'Complexity', value: 82, color: 'bg-primary' },
              { label: 'Security', value: 95, color: 'bg-secondary' },
            ].map((stat, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between text-[10px] sm:text-xs font-bold">
                  <span>{stat.label}</span>
                  <span className="text-white/40">{stat.value}%</span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${stat.value}%` }}
                    className={cn("h-full rounded-full", stat.color)}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Core Proficiency */}
        <section className="glass rounded-3xl p-6 sm:p-8 space-y-6">
          <h3 className="text-lg sm:text-xl font-bold flex items-center gap-2">
            <Code2 className="w-5 h-5 text-secondary" />
            Core Proficiency
          </h3>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {(githubData?.techStack || resumeData?.skills || [
              { name: 'TypeScript', proficiency: 90 },
              { name: 'Node.js', proficiency: 85 },
              { name: 'React', proficiency: 80 },
              { name: 'PostgreSQL', proficiency: 75 },
            ]).slice(0, 4).map((item: any, i: number) => (
              <div key={i} className="p-3 sm:p-4 rounded-2xl bg-white/5 border border-white/5">
                <Code2 className="w-4 h-4 sm:w-5 sm:h-5 text-white/40 mb-2 sm:mb-3" />
                <h4 className="text-xs sm:text-sm font-bold truncate">{item.name || item.label || item}</h4>
                <p className="text-[9px] sm:text-[10px] text-white/40 uppercase tracking-wider mt-1">
                  {(item.proficiency || 80) > 80 ? 'Expert' : (item.proficiency || 80) > 60 ? 'Advanced' : 'Intermediate'}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Backend Mastery */}
        <section className="glass rounded-3xl p-6 sm:p-8 space-y-6">
          <h3 className="text-lg sm:text-xl font-bold flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-accent" />
            Backend Mastery
          </h3>
          <div className="space-y-3 sm:space-y-4">
            {(githubData?.techStack?.filter((s: any) => ['Node.js', 'Python', 'Go', 'Java', 'PostgreSQL', 'MongoDB', 'Redis', 'AWS', 'Docker'].includes(s.name)) || [
              { name: 'Distributed Systems', proficiency: 96 },
              { name: 'Microservices', proficiency: 88 },
              { name: 'API Design', proficiency: 94 },
            ]).slice(0, 3).map((item: any, i: number) => (
              <div key={i} className="flex items-center justify-between p-3 sm:p-4 rounded-2xl bg-white/5 border border-white/5">
                <span className="text-xs sm:text-sm font-bold truncate pr-2">{item.name || item.title}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-accent/10 flex items-center justify-center text-accent text-[10px] sm:text-xs font-bold">
                    {item.proficiency || item.score || 85}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full py-3 bg-white/5 hover:bg-white/10 rounded-xl text-[10px] sm:text-xs font-bold transition-all flex items-center justify-center gap-2">
            View Full Tech Stack <ChevronRight className="w-4 h-4" />
          </button>
        </section>

        {/* Premium Repositories */}
        <section className="lg:col-span-3 glass rounded-3xl p-6 sm:p-8">
          <h3 className="text-lg sm:text-xl font-bold mb-6 sm:mb-8">Premium Repositories</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {(githubData?.stats?.repositories ? [
              { name: 'Project Alpha', desc: 'High-performance system architecture.', stars: 120, forks: 40 },
              { name: 'Project Beta', desc: 'Scalable microservices implementation.', stars: 84, forks: 12 },
              { name: 'Project Gamma', desc: 'Modern UI component library.', stars: 240, forks: 31 },
            ] : [
              { name: 'nebula-core', desc: 'High-performance distributed event bus written in Rust.', stars: 1200, forks: 140 },
              { name: 'oracle-sdk', desc: 'The official SDK for career intelligence integration.', stars: 840, forks: 92 },
              { name: 'luminous-ui', desc: 'A futuristic component library for React.', stars: 2400, forks: 310 },
            ]).map((repo, i) => (
              <div key={i} className="p-5 sm:p-6 rounded-2xl bg-white/5 border border-white/5 hover:border-primary/30 transition-all group">
                <div className="flex items-center justify-between mb-3 sm:mb-4">
                  <GitBranch className="w-5 h-5 text-primary" />
                  <ExternalLink className="w-4 h-4 text-white/20 group-hover:text-white transition-colors" />
                </div>
                <h4 className="text-base sm:text-lg font-bold mb-2 group-hover:text-primary transition-colors">{repo.name}</h4>
                <p className="text-xs sm:text-sm text-white/50 mb-4 sm:mb-6 line-clamp-2">{repo.desc}</p>
                <div className="flex items-center gap-4 text-[10px] sm:text-xs font-bold text-white/30">
                  <span className="flex items-center gap-1">★ {repo.stars}</span>
                  <span className="flex items-center gap-1">⑂ {repo.forks}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

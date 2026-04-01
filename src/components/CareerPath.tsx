import React from 'react';
import { 
  TrendingUp, 
  Zap, 
  ChevronRight, 
  ArrowUpRight,
  Clock,
  Briefcase,
  MapPin,
  IndianRupee
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip,
  CartesianGrid
} from 'recharts';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { useData } from '../DataContext';
import { useEffect } from 'react';

const salaryData = [
  { year: '2021', salary: 120 },
  { year: '2022', salary: 145 },
  { year: '2023', salary: 180 },
  { year: '2024', salary: 210 },
  { year: '2025', salary: 245 },
  { year: '2026', salary: 290 },
];

export function CareerPath() {
  const { updateData } = useData();

  useEffect(() => {
    updateData('careerPathData', {
      salaryData,
      milestones: [
        { title: 'System Design Mastery', desc: 'Complete L6 architecture certification and lead 2 cross-functional projects.', date: 'Q3 2025' },
        { title: 'Staff Engineer Promotion', desc: 'Targeted transition at current firm or high-match external role.', date: 'Q1 2026' },
        { title: 'Technical Leadership', desc: 'Manage a team of 12+ engineers or lead a major product vertical.', date: '2027' },
      ]
    });
  }, [updateData]);

  return (
    <div className="p-4 sm:p-8 space-y-6 sm:space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-display font-bold">Architectural Trajectory</h2>
          <p className="text-xs sm:text-base text-white/40 mt-2">Predictive analysis of your career growth over the next 36 months.</p>
        </div>
        <div className="flex flex-row gap-3">
          <button className="flex-1 sm:flex-none px-4 py-2.5 glass rounded-xl text-xs sm:text-sm font-bold hover:bg-white/10 transition-colors">Export Path</button>
          <button className="flex-1 sm:flex-none px-4 py-2.5 bg-primary rounded-xl text-xs sm:text-sm font-bold hover:bg-primary/90 transition-colors">Simulation Mode</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        <div className="lg:col-span-2 space-y-6 sm:space-y-8">
          {/* Salary Projection Chart */}
          <section className="glass rounded-3xl p-4 sm:p-8 overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 sm:mb-8 gap-4">
              <h3 className="text-lg sm:text-xl font-bold flex items-center gap-2">
                <IndianRupee className="w-5 h-5 text-accent" />
                Luminous Growth Projections
              </h3>
              <div className="flex items-center gap-4 text-[10px] sm:text-xs font-bold text-white/40 uppercase tracking-widest">
                <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-primary" /> Actual</span>
                <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-accent" /> Projected</span>
              </div>
            </div>
            
            <div className="h-64 sm:h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salaryData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorSalary" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis 
                    dataKey="year" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }}
                    dy={10}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }}
                    tickFormatter={(value) => `₹${value}L`}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#141417', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: '12px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="salary" 
                    stroke="#3B82F6" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorSalary)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Timeline */}
          <section className="glass rounded-3xl p-4 sm:p-8">
            <h3 className="text-lg sm:text-xl font-bold mb-6 sm:mb-8">Milestone Roadmap</h3>
            <div className="space-y-8 sm:space-y-12 relative">
              <div className="absolute left-5 sm:left-6 top-0 bottom-0 w-px bg-white/5" />
              {[
                { title: 'System Design Mastery', desc: 'Complete L6 architecture certification and lead 2 cross-functional projects.', date: 'Q3 2025', icon: Zap, color: 'bg-primary' },
                { title: 'Staff Engineer Promotion', desc: 'Targeted transition at current firm or high-match external role.', date: 'Q1 2026', icon: Briefcase, color: 'bg-secondary' },
                { title: 'Technical Leadership', desc: 'Manage a team of 12+ engineers or lead a major product vertical.', date: '2027', icon: TrendingUp, color: 'bg-accent' },
              ].map((milestone, i) => (
                <div key={i} className="flex gap-4 sm:gap-8 relative">
                  <div className={cn("w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center z-10 shrink-0", milestone.color)}>
                    <milestone.icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </div>
                  <div className="pt-1">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 mb-2">
                      <h4 className="text-base sm:text-lg font-bold">{milestone.title}</h4>
                      <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest">{milestone.date}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-white/50 leading-relaxed max-w-xl">{milestone.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-6 sm:space-y-8">
          <section className="glass rounded-3xl p-4 sm:p-8">
            <h4 className="text-xs sm:text-sm font-bold text-white/40 uppercase tracking-wider mb-6">Skill Velocity</h4>
            <div className="space-y-6 sm:space-y-8">
              {[
                { label: 'Kubernetes', progress: 85, trend: '+12%' },
                { label: 'Go (Golang)', progress: 92, trend: '+5%' },
                { label: 'Rust', progress: 34, trend: '+28%' },
                { label: 'GraphQL', progress: 76, trend: '+2%' },
              ].map((skill, i) => (
                <div key={i} className="space-y-3">
                  <div className="flex justify-between items-end">
                    <span className="text-sm sm:text-base font-bold">{skill.label}</span>
                    <span className="text-[10px] sm:text-xs font-bold text-accent">{skill.trend}</span>
                  </div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${skill.progress}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="glass rounded-3xl p-4 sm:p-8 bg-gradient-to-br from-primary/10 to-secondary/10 border-primary/20">
            <div className="flex items-center gap-3 mb-4">
              <Zap className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
              <h4 className="text-base sm:text-lg font-bold">Oracle's Advice</h4>
            </div>
            <p className="text-xs sm:text-sm text-white/70 leading-relaxed mb-6">
              "To reach Staff level by Q1 2026, focus on <span className="text-white font-bold">Organizational Impact</span>. 
              Start documenting your architectural decisions in RFCs and mentor at least two mid-level engineers."
            </p>
            <button className="w-full py-3 bg-white/10 hover:bg-white/20 rounded-xl text-[10px] sm:text-xs font-bold transition-all">
              Generate Detailed Action Plan
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}

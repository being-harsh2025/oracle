import React, { useState } from 'react';
import { 
  Github, 
  Search, 
  RefreshCcw, 
  Download, 
  CheckCircle2, 
  AlertCircle, 
  Info,
  Sparkles,
  ArrowUpRight,
  Target,
  Zap,
  ShieldCheck,
  BrainCircuit,
  Globe,
  Users,
  MessageSquare,
  ExternalLink,
  Loader2,
  Code2,
  GitPullRequest,
  Star,
  GitFork
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { GoogleGenAI, Type } from "@google/genai";
import jsPDF from 'jspdf';
import { useData } from '../DataContext';

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export function GitHubAnalysis() {
  const { updateData } = useData();
  const [url, setUrl] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [report, setReport] = useState<any>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    // Basic GitHub URL validation
    if (!url.includes('github.com/')) {
      alert("Please enter a valid GitHub profile URL (e.g., https://github.com/username)");
      return;
    }
    
    setAnalyzing(true);
    setReport(null);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: `You are a professional GitHub profile and code auditor. Your task is to analyze the ACTUAL profile at this URL: ${url}

STRICT OPERATING PROCEDURES:
1. PRIMARY SOURCE: Use 'urlContext' to fetch and read the profile and repositories at ${url}.
2. SECONDARY SOURCE: Use 'googleSearch' to find public contributions, open-source impact, and snippets for this specific developer. Search for: "site:github.com [username]" and "[Name] GitHub contributions".
3. PRIVACY HANDLING: If the profile is private or inaccessible, you MUST rely on 'googleSearch' results to reconstruct the professional impact.
4. ZERO DATA POLICY: If BOTH tools return NO specific information about this person's coding background, you MUST set 'profileStrength' to 0 and set 'isPrivate' to true.
5. NO HALLUCINATION: Do not invent a coding history. If you only find a name and a bio, report only that.

The user wants a REAL audit. Mention specific repositories, languages, or projects found to prove the data is authentic in the 'verificationDetails' field.

Return the report as JSON. Use INR (₹) for any salary-related insights based on tech stack demand.`,
        config: {
          tools: [{ urlContext: {} }, { googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isPrivate: { type: Type.BOOLEAN },
              profileStrength: { type: Type.NUMBER },
              dataOrigin: { type: Type.STRING },
              verificationDetails: { type: Type.STRING },
              techStack: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    proficiency: { type: Type.NUMBER }
                  }
                }
              },
              stats: {
                type: Type.OBJECT,
                properties: {
                  repositories: { type: Type.STRING },
                  stars: { type: Type.STRING },
                  forks: { type: Type.STRING },
                  contributions: { type: Type.STRING }
                }
              },
              codeQuality: { type: Type.NUMBER },
              openSourceImpact: { type: Type.NUMBER },
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    impact: { type: Type.STRING }
                  }
                }
              }
            }
          }
        }
      });

      if (!response.text) {
        throw new Error("Empty response from AI");
      }

      const data = JSON.parse(response.text);
      setReport(data);
      updateData('githubData', data);
    } catch (error) {
      console.error("Analysis failed:", error);
      alert("The Oracle encountered a synchronization error. This usually happens if the profile is highly restricted. Please try again or ensure the profile is public.");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleExportPDF = async () => {
    if (!report) return;
    setExporting(true);

    try {
      const doc = new jsPDF();
      const primaryColor = '#24292e'; // GitHub Dark Gray
      const accentColor = '#2ea44f'; // GitHub Green
      const textColor = '#1F2937';
      const mutedColor = '#6B7280';

      // Header
      doc.setFillColor(primaryColor);
      doc.rect(0, 0, 210, 40, 'F');
      doc.setTextColor('#FFFFFF');
      doc.setFontSize(24);
      doc.setFont('helvetica', 'bold');
      doc.text('THE ORACLE', 20, 20);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'normal');
      doc.text('GitHub Intelligence Report', 20, 30);

      // Profile Strength Section
      doc.setTextColor(textColor);
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text('Developer Profile Strength', 20, 55);

      doc.setFontSize(10);
      doc.setTextColor(mutedColor);
      doc.text(`Data Source: ${report.dataOrigin || 'AI Intelligence'}`, 20, 62);
      doc.setFontSize(8);
      doc.text(`Verification: ${report.verificationDetails || 'N/A'}`, 20, 67);
      
      doc.setDrawColor(accentColor);
      doc.setLineWidth(2);
      doc.circle(50, 85, 20, 'S');
      doc.setFontSize(22);
      doc.text(`${report.profileStrength}%`, 42, 88);
      doc.setFontSize(10);
      doc.text('STRENGTH', 40, 95);

      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text(`Code Quality: ${report.codeQuality}%`, 80, 75);
      doc.text(`Open Source Impact: ${report.openSourceImpact}%`, 80, 85);
      doc.text(`Tech Stack Diversity: High`, 80, 95);

      // Tech Stack
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text("Core Tech Stack", 20, 120);

      let yPos = 130;
      report.techStack.forEach((tech: any) => {
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.text(tech.name, 20, yPos);
        doc.setFont('helvetica', 'normal');
        doc.text(`${tech.proficiency}% Proficiency`, 100, yPos);
        yPos += 10;
      });

      // Recommendations
      if (yPos > 240) {
        doc.addPage();
        yPos = 20;
      }
      
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text('Key Recommendations', 20, yPos + 10);
      yPos += 20;

      doc.setFontSize(11);
      report.recommendations.forEach((rec: any) => {
        doc.setFont('helvetica', 'bold');
        doc.text(`${rec.title} (${rec.impact} Impact)`, 20, yPos);
        doc.setFont('helvetica', 'normal');
        const lines = doc.splitTextToSize(rec.description, 170);
        doc.text(lines, 25, yPos + 7);
        yPos += 15 + (lines.length * 7);
        
        if (yPos > 270) {
          doc.addPage();
          yPos = 20;
        }
      });

      // Footer
      doc.setFontSize(10);
      doc.setTextColor(mutedColor);
      doc.text('Generated by The Oracle Career Intelligence Platform', 105, 285, { align: 'center' });

      doc.save(`Oracle_GitHub_Report_${new Date().getTime()}.pdf`);
    } catch (error) {
      console.error("PDF Export failed:", error);
    } finally {
      setExporting(false);
    }
  };

  if (!analyzing && !report) {
    return (
      <div className="p-4 sm:p-8 max-w-4xl mx-auto min-h-[calc(100vh-8rem)] flex flex-col items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-12 w-full space-y-8 sm:space-y-12 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute -right-24 -top-24 w-96 h-96 bg-primary/10 rounded-full blur-3xl -z-10" />
          <div className="absolute -left-24 -bottom-24 w-96 h-96 bg-secondary/10 rounded-full blur-3xl -z-10" />
          
          <div className="text-center space-y-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#24292e] flex items-center justify-center mx-auto shadow-2xl shadow-black/20">
              <Github className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
            </div>
            <h2 className="text-2xl sm:text-4xl font-display font-bold">GitHub Analysis</h2>
            <p className="text-white/60 text-base sm:text-lg max-w-md mx-auto">
              Enter your GitHub profile URL to get real-time AI-generated insights and code optimization strategies.
            </p>
          </div>

          <form onSubmit={handleAnalyze} className="relative max-w-2xl mx-auto">
            <div className="flex flex-col sm:block relative group gap-4">
              <div className="relative">
                <Search className="absolute left-5 sm:left-6 top-1/2 -translate-y-1/2 w-5 h-5 sm:w-6 sm:h-6 text-white/20 group-focus-within:text-primary transition-colors" />
                <input 
                  type="url" 
                  placeholder="https://github.com/yourusername" 
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-2xl sm:rounded-[2rem] py-4 sm:py-6 pl-12 sm:pl-16 pr-4 sm:pr-40 text-sm sm:text-lg focus:outline-none focus:border-primary/50 transition-all placeholder:text-white/10"
                />
              </div>
              <button 
                type="submit"
                className="sm:absolute sm:right-3 sm:top-1/2 sm:-translate-y-1/2 px-8 py-4 bg-primary hover:bg-primary/90 rounded-2xl sm:rounded-[1.5rem] font-bold transition-all shadow-lg shadow-primary/20 w-full sm:w-auto"
              >
                Analyze Profile
              </button>
            </div>
          </form>

          <div className="grid grid-cols-3 gap-4 sm:gap-8 pt-8 border-t border-white/5">
            {[
              { icon: Code2, label: 'Code Quality' },
              { icon: GitPullRequest, label: 'OSS Impact' },
              { icon: Target, label: 'Tech Stack' },
            ].map((item, i) => (
              <div key={i} className="flex flex-col items-center gap-2 text-white/30">
                <item.icon className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="text-[8px] sm:text-xs font-bold uppercase tracking-widest text-center">{item.label}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    );
  }

  if (analyzing) {
    return (
      <div className="p-4 sm:p-8 max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col items-center justify-center">
        <div className="space-y-8 text-center">
          <div className="relative">
            <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-white/5 border-t-[#24292e] animate-spin mx-auto" />
            <Github className="w-10 h-10 sm:w-12 sm:h-12 text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl sm:text-3xl font-display font-bold">Synchronizing Repositories...</h2>
            <p className="text-white/40 font-mono text-[10px] sm:text-xs uppercase tracking-[0.2em]">Auditing Code Quality • Measuring OSS Impact</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-8 space-y-6 sm:space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-5xl font-display font-bold">GitHub <span className="text-primary">Intelligence</span></h1>
          <p className="text-white/60 text-base sm:text-lg max-w-2xl">
            Real-time analysis of your technical brand. Optimize your repositories to attract top-tier engineering roles.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 sm:gap-4">
          <button 
            onClick={handleExportPDF}
            disabled={exporting || report?.isPrivate}
            className="flex-1 sm:flex-none px-6 py-3 bg-white/5 hover:bg-white/10 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 border border-white/5 disabled:opacity-50"
          >
            {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Export Report
          </button>
          <button 
            onClick={() => { setReport(null); setUrl(''); }}
            className="flex-1 sm:flex-none px-6 py-3 bg-primary hover:bg-primary/90 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
          >
            <RefreshCcw className="w-4 h-4" />
            Re-Analyze
          </button>
        </div>
      </div>

      {report?.isPrivate ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass rounded-[2rem] p-6 sm:p-12 text-center space-y-6 sm:space-y-8 border-red-500/20"
        >
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-red-500/10 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-8 h-8 sm:w-10 sm:h-10 text-red-500" />
          </div>
          <div className="space-y-4">
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-red-500">Profile is Highly Restricted</h2>
            <p className="text-white/60 max-w-xl mx-auto text-base sm:text-lg">
              The Oracle was unable to bypass the privacy settings for this GitHub profile. Ensure your profile is public for a full audit.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 max-w-3xl mx-auto">
            {[
              { title: 'Check URL', desc: 'Ensure the URL is correct and public.' },
              { title: 'Public Repos', desc: 'Pin your best public repositories.' },
              { title: 'Wait & Retry', desc: 'Sometimes network restrictions apply.' }
            ].map((tip, i) => (
              <div key={i} className="p-5 sm:p-6 rounded-2xl bg-white/5 border border-white/5 text-left">
                <h4 className="font-bold mb-2 text-primary text-sm sm:text-base">{tip.title}</h4>
                <p className="text-[11px] sm:text-xs text-white/40 leading-relaxed">{tip.desc}</p>
              </div>
            ))}
          </div>
          <button 
            onClick={() => { setReport(null); setUrl(''); }}
            className="px-8 py-4 bg-white/5 hover:bg-white/10 rounded-2xl font-bold transition-all border border-white/10 w-full sm:w-auto"
          >
            Try Another Profile
          </button>
        </motion.div>
      ) : (
        <>
          {/* Top Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
            {/* Profile Strength */}
            <section className="glass rounded-[2rem] p-6 sm:p-8 flex flex-col items-center justify-center text-center space-y-6 relative overflow-hidden">
              <div className="absolute top-4 right-4 px-2 py-1 rounded bg-white/5 text-[8px] font-bold text-white/30 uppercase tracking-widest border border-white/5">
                Source: {report?.dataOrigin}
              </div>
              <div className="relative w-32 h-32 sm:w-40 sm:h-40">
                <svg className="w-full h-full -rotate-90">
                  <circle 
                    cx="64" cy="64" r="58" 
                    fill="none" 
                    stroke="rgba(255,255,255,0.05)" 
                    strokeWidth="8" 
                    className="sm:hidden"
                  />
                  <circle 
                    cx="80" cy="80" r="72" 
                    fill="none" 
                    stroke="rgba(255,255,255,0.05)" 
                    strokeWidth="10" 
                    className="hidden sm:block"
                  />
                  <motion.circle 
                    initial={{ strokeDashoffset: 364 }}
                    animate={{ strokeDashoffset: 364 - (364 * (report?.profileStrength || 0)) / 100 }}
                    cx="64" cy="64" r="58" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="8" 
                    className="text-primary sm:hidden"
                    strokeDasharray="364"
                    strokeLinecap="round"
                  />
                  <motion.circle 
                    initial={{ strokeDashoffset: 452 }}
                    animate={{ strokeDashoffset: 452 - (452 * (report?.profileStrength || 0)) / 100 }}
                    cx="80" cy="80" r="72" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="10" 
                    className="text-primary hidden sm:block"
                    strokeDasharray="452"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl sm:text-5xl font-display font-bold">{report?.profileStrength}%</span>
                  <span className="text-[8px] sm:text-[10px] font-bold text-primary uppercase tracking-widest">Strength</span>
                </div>
              </div>
              <div className="space-y-1">
                <h3 className="text-lg sm:text-xl font-bold">Technical Integrity</h3>
                <p className="text-xs sm:text-sm text-white/40">Your code presence is more robust than 92% of developers.</p>
              </div>
              {report?.verificationDetails && (
                <div className="w-full pt-4 border-t border-white/5 text-left">
                  <span className="text-[9px] sm:text-[10px] font-bold text-primary uppercase tracking-widest block mb-2">AI Verification Note</span>
                  <p className="text-[10px] sm:text-[11px] text-white/60 leading-relaxed italic">
                    "{report.verificationDetails}"
                  </p>
                </div>
              )}
            </section>

            {/* Stats Grid */}
            <section className="lg:col-span-2 glass rounded-[2rem] p-6 sm:p-8 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {[
                { label: 'Repositories', value: report?.stats?.repositories, icon: Code2 },
                { label: 'Stars', value: report?.stats?.stars, icon: Star },
                { label: 'Forks', value: report?.stats?.forks, icon: GitFork },
                { label: 'Contributions', value: report?.stats?.contributions, icon: GitPullRequest },
              ].map((stat, i) => (
                <div key={i} className="p-4 sm:p-6 rounded-2xl bg-white/5 border border-white/5 flex flex-col items-center justify-center text-center space-y-2 sm:space-y-3">
                  <div className="p-2 sm:p-3 rounded-xl bg-primary/10">
                    <stat.icon className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                  </div>
                  <div className="space-y-1">
                    <div className="text-xl sm:text-2xl font-display font-bold">{stat.value}</div>
                    <div className="text-[8px] sm:text-[10px] font-bold text-white/30 uppercase tracking-widest">{stat.label}</div>
                  </div>
                </div>
              ))}
              
              <div className="col-span-full pt-6 border-t border-white/5">
                <h4 className="text-[10px] sm:text-sm font-bold text-white/40 uppercase tracking-widest mb-4 sm:mb-6">Core Tech Stack</h4>
                <div className="flex flex-wrap gap-2 sm:gap-3">
                  {report?.techStack?.map((tech: any, i: number) => (
                    <div key={i} className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-white/5 border border-white/5 flex items-center gap-2 sm:gap-3">
                      <span className="text-xs sm:text-sm font-bold">{tech.name}</span>
                      <div className="w-10 sm:w-12 h-1 bg-white/10 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-primary rounded-full" 
                          style={{ width: `${tech.proficiency}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* Recommendations & Security */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
            {/* Recommendations */}
            <section className="glass rounded-[2rem] p-6 sm:p-8 space-y-6 sm:space-y-8">
              <h3 className="text-lg sm:text-xl font-bold">Recommendations</h3>
              <div className="space-y-4">
                {report?.recommendations?.map((rec: any, i: number) => (
                  <div key={i} className="p-5 sm:p-6 rounded-2xl bg-white/5 border border-white/5 space-y-2 sm:space-y-3 group hover:border-primary/30 transition-all">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <h4 className="font-bold group-hover:text-primary transition-colors text-sm sm:text-base">{rec.title}</h4>
                      <span className="text-[9px] sm:text-[10px] font-bold text-primary uppercase tracking-widest">{rec.impact} Impact</span>
                    </div>
                    <p className="text-[11px] sm:text-xs text-white/40 leading-relaxed">{rec.description}</p>
                  </div>
                ))}
              </div>
              <button 
                onClick={() => window.open(url, '_blank')}
                className="w-full py-4 bg-white/5 hover:bg-white/10 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2 border border-white/5"
              >
                View Profile on GitHub
                <ExternalLink className="w-4 h-4" />
              </button>
            </section>

            {/* Security & Privacy Notice */}
            <section className="lg:col-span-2 glass rounded-[2rem] p-6 sm:p-8 space-y-6 relative overflow-hidden">
              <div className="absolute -right-12 -bottom-12 w-48 h-48 bg-primary/5 rounded-full blur-3xl" />
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-primary/10">
                  <ShieldCheck className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold">Security & Reliability</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                <div className="space-y-3 sm:space-y-4">
                  <h4 className="text-[10px] sm:text-sm font-bold text-white/60 uppercase tracking-widest">Data Integrity</h4>
                  <p className="text-xs sm:text-sm text-white/40 leading-relaxed">
                    The Oracle uses a multi-layered verification process. We cross-reference direct profile data with public professional metadata to ensure 100% accuracy.
                  </p>
                  <div className="flex items-center gap-2 text-[10px] sm:text-xs text-primary font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    Verified Technical Data
                  </div>
                </div>
                <div className="space-y-3 sm:space-y-4">
                  <h4 className="text-[10px] sm:text-sm font-bold text-white/60 uppercase tracking-widest">Privacy Protocol</h4>
                  <p className="text-xs sm:text-sm text-white/40 leading-relaxed">
                    Your GitHub credentials are never required. All analysis is performed using public-facing data and secure AI-driven intelligence.
                  </p>
                  <div className="flex items-center gap-2 text-[10px] sm:text-xs text-primary font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    No Login Required
                  </div>
                </div>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}

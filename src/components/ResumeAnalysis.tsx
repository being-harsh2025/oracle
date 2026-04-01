import React, { useState, useRef } from 'react';
import { 
  FileText, 
  Upload, 
  RefreshCcw, 
  Download, 
  CheckCircle2, 
  AlertCircle, 
  Info,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Target,
  Zap,
  ShieldCheck,
  BrainCircuit,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { GoogleGenAI, Type } from "@google/genai";
import jsPDF from 'jspdf';
import { useData } from '../DataContext';

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export function ResumeAnalysis() {
  const { updateData } = useData();
  const [file, setFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [report, setReport] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      analyzeResume(e.target.files[0]);
    }
  };

  const analyzeResume = async (file: File) => {
    setAnalyzing(true);
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64Data = e.target?.result?.toString().split(',')[1];
        if (!base64Data) {
          setAnalyzing(false);
          return;
        }

        try {
          const response = await ai.models.generateContent({
            model: "gemini-3.1-pro-preview",
            contents: [
              {
                inlineData: {
                  data: base64Data,
                  mimeType: file.type
                }
              },
              {
                text: `Analyze this resume and provide a detailed intelligence report. 
                
                REQUIRED SECTIONS:
                1. ATS Score (0-100) - Be realistic based on formatting and keywords.
                2. Readability & Formatting scores.
                3. Missing Keywords - Specific technical and soft skills missing.
                4. Strategic Improvements - Specific advice on what to add or remove.
                5. Bullet Point Optimization - Take 3 existing bullet points and rewrite them for maximum impact.
                6. Market Position - Salary percentile and gap in INR (₹).
                
                Return the report as JSON.`
              }
            ],
            config: {
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  atsScore: { type: Type.NUMBER },
                  readability: { type: Type.NUMBER },
                  formatting: { type: Type.NUMBER },
                  missingKeywords: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING } 
                  },
                  proTip: { type: Type.STRING },
                  bulletPoints: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        original: { type: Type.STRING },
                        enhanced: { type: Type.STRING },
                        tags: { type: Type.ARRAY, items: { type: Type.STRING } }
                      }
                    }
                  },
                  structure: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING },
                        status: { type: Type.STRING },
                        description: { type: Type.STRING },
                        type: { type: Type.STRING }
                      }
                    }
                  },
                  marketPosition: {
                    type: Type.OBJECT,
                    properties: {
                      percentile: { type: Type.NUMBER },
                      salaryGap: { type: Type.STRING },
                      demandScore: { type: Type.STRING }
                    }
                  }
                }
              }
            }
          });

          const data = JSON.parse(response.text || '{}');
          setReport(data);
          updateData('resumeData', data);
        } catch (error) {
          console.error("AI Analysis failed:", error);
        } finally {
          setAnalyzing(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("File reading failed:", error);
      setAnalyzing(false);
    }
  };

  const handleExportPDF = async () => {
    if (!report) return;
    setExporting(true);

    try {
      const doc = new jsPDF();
      const primaryColor = '#3B82F6';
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
      doc.text('Resume Intelligence Report', 20, 30);

      // ATS Score Section
      doc.setTextColor(textColor);
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text('ATS Compliance Score', 20, 55);
      
      doc.setDrawColor(primaryColor);
      doc.setLineWidth(2);
      doc.circle(50, 85, 20, 'S');
      doc.setFontSize(22);
      doc.text(`${report.atsScore}`, 45, 88);
      doc.setFontSize(10);
      doc.text(report.atsScore > 80 ? 'EXCELLENT' : report.atsScore > 60 ? 'GOOD' : 'NEEDS WORK', 38, 95);

      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text(`Readability: ${report.readability}%`, 80, 75);
      doc.text(`Formatting: ${report.formatting}%`, 80, 85);
      doc.text(`Market Percentile: Top ${report.marketPosition.percentile}%`, 80, 95);

      // Strategic Improvements
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text("Strategic Improvements", 20, 120);

      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(textColor);
      const improvements = [
        `• Missing Keywords: ${report.missingKeywords.join(', ')}`,
        `• Pro Tip: ${report.proTip}`,
        `• Salary Gap: Potential ${report.marketPosition.salaryGap} increase with optimizations.`
      ];
      let yPos = 130;
      improvements.forEach((item) => {
        const lines = doc.splitTextToSize(item, 170);
        doc.text(lines, 20, yPos);
        yPos += (lines.length * 7);
      });

      // Do's and Don'ts
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text("Resume Do's & Don'ts", 20, yPos + 10);
      yPos += 20;

      doc.setFontSize(11);
      doc.setTextColor('#059669'); // Green
      doc.text("DO:", 20, yPos);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(textColor);
      const dos = [
        "Use quantifiable achievements (e.g., 'Increased efficiency by 20%').",
        "Tailor your resume for each job description.",
        "Use standard fonts and clean formatting for ATS.",
        "Include a strong professional summary.",
        "Focus on impact rather than just responsibilities."
      ];
      dos.forEach((item, i) => doc.text(`• ${item}`, 25, yPos + 7 + (i * 7)));

      doc.setFont('helvetica', 'bold');
      doc.setTextColor('#DC2626'); // Red
      doc.text("DON'T:", 110, yPos);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(textColor);
      const donts = [
        "Include irrelevant personal information.",
        "Use complex graphics or tables that confuse ATS.",
        "Have a resume longer than 2 pages.",
        "Use passive language (e.g., 'Responsible for...').",
        "Forget to proofread for typos."
      ];
      donts.forEach((item, i) => doc.text(`• ${item}`, 115, yPos + 7 + (i * 7)));

      yPos += 50;

      // Bullet Point Optimizations
      if (yPos > 240) {
        doc.addPage();
        yPos = 20;
      }

      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(textColor);
      doc.text('Bullet Point Optimizations', 20, yPos);
      yPos += 10;

      report.bulletPoints.forEach((bp: any) => {
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(mutedColor);
        doc.text("ORIGINAL:", 20, yPos);
        doc.setFont('helvetica', 'italic');
        doc.setTextColor(textColor);
        const origLines = doc.splitTextToSize(`"${bp.original}"`, 170);
        doc.text(origLines, 20, yPos + 5);
        
        yPos += 10 + (origLines.length * 5);

        doc.setFont('helvetica', 'bold');
        doc.setTextColor(primaryColor);
        doc.text("ENHANCED:", 20, yPos);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(textColor);
        const enhLines = doc.splitTextToSize(`"${bp.enhanced}"`, 170);
        doc.text(enhLines, 20, yPos + 5);

        yPos += 15 + (enhLines.length * 5);

        if (yPos > 270) {
          doc.addPage();
          yPos = 20;
        }
      });

      // Footer
      doc.setFontSize(10);
      doc.setTextColor(mutedColor);
      doc.text('Generated by The Oracle Career Intelligence Platform', 105, 285, { align: 'center' });

      doc.save(`Oracle_Resume_Report_${new Date().getTime()}.pdf`);
    } catch (error) {
      console.error("PDF Export failed:", error);
    } finally {
      setExporting(false);
    }
  };

  if (!file && !analyzing && !report) {
    return (
      <div className="p-4 sm:p-8 max-w-4xl mx-auto min-h-[calc(100vh-8rem)] flex flex-col items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-12 w-full text-center space-y-6 sm:space-y-8 border-dashed border-2 border-white/10 hover:border-primary/30 transition-all cursor-pointer group"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl oracle-gradient flex items-center justify-center mx-auto shadow-2xl shadow-primary/20 group-hover:scale-110 transition-transform">
            <Upload className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
          </div>
          <div className="space-y-4">
            <h2 className="text-2xl sm:text-4xl font-display font-bold">Resume Analysis</h2>
            <p className="text-white/60 text-base sm:text-lg max-w-md mx-auto">
              Upload your resume (PDF/DOCX) to decode your professional narrative and optimize for ATS.
            </p>
          </div>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept=".pdf,.doc,.docx" 
            onChange={handleFileUpload}
          />
          <button className="px-8 py-4 bg-primary hover:bg-primary/90 rounded-2xl font-bold transition-all shadow-lg shadow-primary/20 w-full sm:w-auto">
            Select File
          </button>
        </motion.div>
      </div>
    );
  }

  if (analyzing) {
    return (
      <div className="p-4 sm:p-8 max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col items-center justify-center">
        <div className="space-y-8 text-center">
          <div className="relative">
            <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-white/5 border-t-primary animate-spin mx-auto" />
            <BrainCircuit className="w-10 h-10 sm:w-12 sm:h-12 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl sm:text-3xl font-display font-bold">Decoding Narrative...</h2>
            <p className="text-white/40 font-mono text-[10px] sm:text-xs uppercase tracking-[0.2em]">Analyzing Technical DNA • Mapping ATS Compliance</p>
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
          <h1 className="text-3xl sm:text-5xl font-display font-bold">Resume <span className="text-gradient">Analysis</span></h1>
          <p className="text-white/60 text-base sm:text-lg max-w-2xl">
            Our AI has decoded your professional narrative. Here is your competitive standing in the current technical landscape.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 sm:gap-4">
          <button 
            onClick={handleExportPDF}
            disabled={exporting}
            className="flex-1 sm:flex-none px-6 py-3 bg-white/5 hover:bg-white/10 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 border border-white/5 disabled:opacity-50"
          >
            {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Export PDF
          </button>
          <button 
            onClick={() => { setReport(null); setFile(null); }}
            className="flex-1 sm:flex-none px-6 py-3 bg-primary hover:bg-primary/90 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
          >
            <RefreshCcw className="w-4 h-4" />
            Re-Analyze
          </button>
        </div>
      </div>

      {/* Top Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        {/* ATS Compliance */}
        <section className="glass rounded-[2rem] p-6 sm:p-8 flex flex-col md:flex-row items-center gap-8 sm:gap-12">
          <div className="relative w-32 h-32 sm:w-48 sm:h-48">
            <svg className="w-full h-full -rotate-90">
              <circle 
                cx="64" cy="64" r="58" 
                fill="none" 
                stroke="rgba(255,255,255,0.05)" 
                strokeWidth="8" 
                className="sm:hidden"
              />
              <circle 
                cx="96" cy="96" r="88" 
                fill="none" 
                stroke="rgba(255,255,255,0.05)" 
                strokeWidth="12" 
                className="hidden sm:block"
              />
              <motion.circle 
                initial={{ strokeDashoffset: 364 }}
                animate={{ strokeDashoffset: 364 - (364 * (report?.atsScore || 0)) / 100 }}
                cx="64" cy="64" r="58" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="8" 
                className="text-primary sm:hidden"
                strokeDasharray="364"
                strokeLinecap="round"
              />
              <motion.circle 
                initial={{ strokeDashoffset: 553 }}
                animate={{ strokeDashoffset: 553 - (553 * (report?.atsScore || 0)) / 100 }}
                cx="96" cy="96" r="88" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="12" 
                className="text-primary hidden sm:block"
                strokeDasharray="553"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl sm:text-6xl font-display font-bold">{report?.atsScore}</span>
              <span className="text-[10px] sm:text-xs font-bold text-primary uppercase tracking-widest">Excellent</span>
            </div>
          </div>
          
          <div className="flex-1 space-y-6 sm:space-y-8 w-full">
            <h3 className="text-lg sm:text-xl font-bold uppercase tracking-wider text-white/40 text-center md:text-left">ATS Compliance</h3>
            <div className="space-y-4 sm:space-y-6">
              {[
                { label: 'Readability', value: report?.readability || 0 },
                { label: 'Formatting', value: report?.formatting || 0 },
              ].map((stat, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex justify-between text-xs sm:text-sm font-bold">
                    <span>{stat.label}</span>
                    <span className="text-primary">{stat.value}%</span>
                  </div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${stat.value}%` }}
                      className="h-full bg-primary rounded-full"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Missing Keywords */}
        <section className="glass rounded-[2rem] p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg sm:text-xl font-bold">Missing Keywords</h3>
            <span className="px-2 sm:px-3 py-1 rounded-full bg-red-500/10 text-red-500 text-[8px] sm:text-[10px] font-bold uppercase tracking-wider">High Priority</span>
          </div>
          <p className="text-xs sm:text-sm text-white/40">Add these to pass 95% of industry filters.</p>
          
          <div className="flex flex-wrap gap-2 sm:gap-3">
            {report?.missingKeywords?.map((keyword: string, i: number) => (
              <span key={i} className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-white/5 border border-white/10 text-xs sm:text-sm font-medium hover:border-primary/50 transition-colors cursor-default">
                {keyword}
              </span>
            ))}
          </div>

          <div className="mt-6 sm:mt-8 p-4 sm:p-6 rounded-2xl bg-primary/5 border border-primary/20 relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-primary/10 rounded-full blur-2xl" />
            <div className="flex gap-3 sm:gap-4 relative z-10">
              <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-primary shrink-0" />
              <div className="space-y-1">
                <h4 className="text-xs sm:text-sm font-bold text-primary">Oracle Pro-Tip</h4>
                <p className="text-[11px] sm:text-xs text-white/70 leading-relaxed">
                  {report?.proTip}
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Bullet Point Optimization */}
      <section className="glass rounded-[2rem] p-6 sm:p-8 space-y-6 sm:space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-xl sm:text-2xl font-bold">Bullet Point Optimization</h3>
            <p className="text-xs sm:text-sm text-white/40">Converting tasks into measurable achievements.</p>
          </div>
          <div className="flex gap-2">
            <button className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"><ChevronLeft className="w-5 h-5" /></button>
            <button className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"><ChevronRight className="w-5 h-5" /></button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {report?.bulletPoints?.map((bp: any, i: number) => (
            <React.Fragment key={i}>
              <div className="space-y-3 sm:space-y-4">
                <div className="flex items-center gap-2 text-[8px] sm:text-[10px] font-bold text-white/40 uppercase tracking-widest">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                  Original Text
                </div>
                <div className="p-4 sm:p-6 rounded-2xl bg-white/5 border border-white/5 min-h-[100px] sm:min-h-[120px] flex flex-col justify-between">
                  <p className="text-xs sm:text-sm text-white/60 italic leading-relaxed">"{bp.original}"</p>
                  <div className="flex flex-wrap gap-2 mt-4">
                    <span className="px-2 py-1 rounded bg-white/5 text-[8px] sm:text-[10px] text-white/40 font-bold uppercase">Weak Verbs</span>
                    <span className="px-2 py-1 rounded bg-white/5 text-[8px] sm:text-[10px] text-white/40 font-bold uppercase">Lacks Data</span>
                  </div>
                </div>
              </div>
              <div className="space-y-3 sm:space-y-4">
                <div className="flex items-center gap-2 text-[8px] sm:text-[10px] font-bold text-primary uppercase tracking-widest">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                  AI-Enhanced Improvement
                </div>
                <div className="p-4 sm:p-6 rounded-2xl bg-primary/5 border border-primary/20 min-h-[100px] sm:min-h-[120px] flex flex-col justify-between relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-3 sm:p-4">
                    <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 text-primary/40" />
                  </div>
                  <p className="text-xs sm:text-sm text-white font-medium leading-relaxed">"{bp.enhanced}"</p>
                  <div className="flex flex-wrap gap-2 mt-4">
                    {bp.tags?.map((tag: string, j: number) => (
                      <span key={j} className="px-2 py-1 rounded bg-primary/20 text-[8px] sm:text-[10px] text-primary font-bold uppercase">{tag}</span>
                    ))}
                  </div>
                </div>
              </div>
            </React.Fragment>
          ))}
        </div>
      </section>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        {/* Structure & Layout */}
        <section className="glass rounded-[2rem] p-6 sm:p-8 space-y-6 sm:space-y-8">
          <h3 className="text-xl sm:text-2xl font-bold">Structure & Layout</h3>
          <div className="space-y-4">
            {report?.structure?.map((item: any, i: number) => (
              <div key={i} className="flex gap-4 sm:gap-6 p-4 sm:p-6 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all">
                <div className={cn(
                  "w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0",
                  item.type === 'success' ? "bg-green-500/10 text-green-500" : 
                  item.type === 'warning' ? "bg-orange-500/10 text-orange-500" : "bg-primary/10 text-primary"
                )}>
                  {item.type === 'success' ? <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6" /> : 
                   item.type === 'warning' ? <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6" /> : <Info className="w-5 h-5 sm:w-6 sm:h-6" />}
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm sm:text-base font-bold">{item.title}</h4>
                  <p className="text-[11px] sm:text-xs text-white/40 leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Market Position */}
        <section className="glass rounded-[2rem] p-6 sm:p-8 space-y-6 sm:space-y-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent -z-10" />
          <h3 className="text-xl sm:text-2xl font-bold">Market Position</h3>
          
          <div className="space-y-4 sm:space-y-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-1">
              <span className="text-[10px] sm:text-sm font-bold text-white/40 uppercase tracking-widest">Percentile (Software Engineering)</span>
              <span className="text-lg sm:text-xl font-display font-bold text-primary">Top {report?.marketPosition?.percentile}%</span>
            </div>
            <div className="h-2.5 sm:h-3 bg-white/5 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${100 - (report?.marketPosition?.percentile || 0)}%` }}
                className="h-full oracle-gradient rounded-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:gap-6">
            <div className="p-4 sm:p-6 rounded-2xl bg-white/5 border border-white/5 space-y-1 sm:space-y-2">
              <span className="text-[8px] sm:text-[10px] font-bold text-white/40 uppercase tracking-widest">Avg. Salary Gap</span>
              <div className="text-lg sm:text-2xl font-display font-bold text-green-500">+{report?.marketPosition?.salaryGap}</div>
            </div>
            <div className="p-4 sm:p-6 rounded-2xl bg-white/5 border border-white/5 space-y-1 sm:space-y-2">
              <span className="text-[8px] sm:text-[10px] font-bold text-white/40 uppercase tracking-widest">Demand Score</span>
              <div className="text-lg sm:text-2xl font-display font-bold text-primary">{report?.marketPosition?.demandScore}</div>
            </div>
          </div>

          <button className="w-full py-4 bg-white/5 hover:bg-white/10 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2 border border-white/5">
            View Detailed Career Map
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </section>
      </div>
    </div>
  );
}

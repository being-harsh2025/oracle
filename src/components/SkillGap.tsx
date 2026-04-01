import React, { useState } from "react";
import {
  Target,
  Zap,
  ChevronRight,
  BookOpen,
  PlayCircle,
  CheckCircle2,
  AlertCircle,
  Search,
  Loader2,
  Sparkles,
  ArrowRight,
  BrainCircuit,
  Trophy,
  ArrowUpRight,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import { useData } from "../DataContext";

// Skill Gap Mapping Component
export function SkillGap() {
  const { updateData } = useData();
  const [targetRole, setTargetRole] = useState("");
  const [currentSkills, setCurrentSkills] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [report, setReport] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (analyzing) return;

    const trimmedRole = targetRole.trim();
    const trimmedSkills = currentSkills.trim();

    console.log("handleAnalyze called", { trimmedRole, trimmedSkills });

    if (!trimmedRole || !trimmedSkills) {
      setError("Please fill in both the target role and your current skills.");
      return;
    }

    setAnalyzing(true);
    setReport(null);
    setError(null);

    try {
      // Use process.env.GEMINI_API_KEY directly as it's injected by Vite define
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        throw new Error(
          "Gemini API key is not configured. Please check your environment variables.",
        );
      }

      const genAI = new GoogleGenAI({ apiKey });

      // Create a timeout promise
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(
          () =>
            reject(
              new Error(
                "The Oracle is taking too long to respond. Please check your connection and try again.",
              ),
            ),
          60000,
        ),
      );

      const apiCallPromise = genAI.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `You are a career growth strategist and technical architect. Analyze the skill gap between the user's current skills and their target role.

Target Role: ${trimmedRole}
Current Skills: ${trimmedSkills}

STRICT OPERATING PROCEDURES:
1. Identify 3-5 critical skill gaps.
2. For each gap, provide current proficiency (0-100) and target proficiency (0-100).
3. Assign priority: 'Critical', 'High', or 'Medium'.
4. Provide 2 high-quality learning resources for each gap.
5. Calculate 'Match Rate' and 'Projected Impact'.
6. Use INR (₹) for any salary projections.

Return JSON.`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              matchRate: { type: Type.NUMBER },
              projectedImpact: { type: Type.STRING },
              skillGaps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    skill: { type: Type.STRING },
                    current: { type: Type.NUMBER },
                    target: { type: Type.NUMBER },
                    priority: { type: Type.STRING },
                    impactNote: { type: Type.STRING },
                    resources: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          title: { type: Type.STRING },
                          type: { type: Type.STRING },
                          platform: { type: Type.STRING },
                          url: { type: Type.STRING },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      });

      const response = (await Promise.race([
        apiCallPromise,
        timeoutPromise,
      ])) as any;

      console.log("Gemini API response received");
      if (!response.text) {
        throw new Error(
          "The Oracle returned an empty response. Please try again.",
        );
      }

      try {
        const data = JSON.parse(response.text);
        console.log("Analysis complete:", data);
        setReport(data);
        updateData("skillGapData", data);

        // Save context for other components (like Market)
        localStorage.setItem(
          "user_career_context",
          JSON.stringify({
            targetRole: trimmedRole,
            currentSkills: trimmedSkills,
            lastAnalysis: Date.now(),
          }),
        );
      } catch (parseError) {
        console.error("Failed to parse AI response:", response.text);
        throw new Error(
          "Failed to parse the analysis report. The AI response was not valid JSON.",
        );
      }
    } catch (err: any) {
      console.error("Skill gap analysis failed:", err);
      setError(err.message || "An unexpected error occurred during analysis.");
    } finally {
      setAnalyzing(false);
    }
  };

  if (!analyzing && !report) {
    return (
      <div className="p-4 sm:p-8 max-w-4xl mx-auto min-h-[calc(100vh-8rem)] flex flex-col items-center justify-center py-8 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-3xl sm:rounded-[2.5rem] p-6 sm:p-12 w-full space-y-8 sm:space-y-12 border border-white/5 relative overflow-hidden"
        >
          <div className="absolute -right-24 -top-24 w-64 h-64 sm:w-96 sm:h-96 bg-primary/10 rounded-full blur-3xl -z-10" />
          <div className="absolute -left-24 -bottom-24 w-64 h-64 sm:w-96 sm:h-96 bg-secondary/10 rounded-full blur-3xl -z-10" />

          <div className="text-center space-y-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto shadow-2xl shadow-primary/20">
              <Target className="w-8 h-8 sm:w-10 sm:h-10 text-primary" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-display font-bold">
              Skill Gap Mapping
            </h2>
            <p className="text-white/60 text-base sm:text-lg max-w-md mx-auto">
              Define your target role and current stack to generate a
              personalized technical roadmap.
            </p>
          </div>

          <form
            onSubmit={handleAnalyze}
            className="space-y-6 max-w-2xl mx-auto"
          >
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-3"
              >
                <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-red-500">
                    Analysis Failed
                  </p>
                  <p className="text-xs text-red-500/70">{error}</p>
                </div>
              </motion.div>
            )}
            <div className="space-y-2">
              <label className="text-[10px] sm:text-xs font-bold text-white/40 uppercase tracking-widest ml-4">
                Target Role
              </label>
              <div className="relative group">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20 group-focus-within:text-primary transition-colors" />
                <input
                  type="text"
                  placeholder="e.g. Staff Software Engineer, AI Architect"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAnalyze();
                    }
                  }}
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 sm:py-5 pl-14 pr-6 text-base sm:text-lg focus:outline-none focus:border-primary/50 transition-all placeholder:text-white/10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] sm:text-xs font-bold text-white/40 uppercase tracking-widest ml-4">
                Current Skills & Stack
              </label>
              <textarea
                placeholder="e.g. React, Node.js, AWS, 5 years of experience in backend systems..."
                value={currentSkills}
                onChange={(e) => setCurrentSkills(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleAnalyze();
                  }
                }}
                required
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 sm:py-5 px-6 text-base sm:text-lg focus:outline-none focus:border-primary/50 transition-all placeholder:text-white/10 min-h-[120px] sm:min-h-[150px] resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={analyzing}
              className="w-full py-4 sm:py-6 bg-primary hover:bg-primary/90 rounded-2xl font-bold text-base sm:text-lg transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-3 group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {analyzing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  Generate Roadmap
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>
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
          <div className="space-y-4">
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-display font-bold">
                Mapping Trajectory...
              </h2>
              <p className="text-white/40 font-mono text-[10px] sm:text-xs uppercase tracking-[0.2em]">
                Auditing Benchmarks • Curating Resources
              </p>
            </div>
            <button
              onClick={() => setAnalyzing(false)}
              className="px-6 py-2 rounded-xl bg-white/5 border border-white/10 text-white/40 text-[10px] font-bold uppercase tracking-widest hover:bg-white/10 transition-all"
            >
              Cancel Analysis
            </button>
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
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl sm:text-5xl font-display font-bold">
              Skill <span className="text-primary">Gap</span>
            </h1>
            <div className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] sm:text-xs font-bold uppercase tracking-widest">
              {report?.matchRate}% Match
            </div>
          </div>
          <p className="text-white/60 text-sm sm:text-lg max-w-2xl">
            Targeting <span className="text-white font-bold">{targetRole}</span>
            . Here is your personalized bridge to the next level.
          </p>
        </div>
        <button
          onClick={() => {
            setReport(null);
            setTargetRole("");
            setCurrentSkills("");
          }}
          className="w-full md:w-auto px-6 sm:px-8 py-3 sm:py-4 bg-white/5 hover:bg-white/10 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2 border border-white/5"
        >
          <Zap className="w-4 h-4" />
          New Analysis
        </button>
      </div>

      {/* Main Analysis Section */}
      <div className="grid grid-cols-1 gap-6 sm:gap-8">
        {report?.skillGaps?.map((gap: any, i: number) => (
          <motion.section
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass rounded-3xl sm:rounded-[2.5rem] p-6 sm:p-8 border border-white/5"
          >
            <div className="flex flex-col lg:flex-row gap-8 sm:gap-12">
              {/* Left: Skill Stats */}
              <div className="lg:w-1/3 space-y-6 sm:space-y-8">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl sm:text-2xl font-bold">{gap.skill}</h3>
                  <span
                    className={cn(
                      "px-2.5 py-1 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-wider",
                      gap.priority === "Critical"
                        ? "bg-red-500/10 text-red-500"
                        : gap.priority === "High"
                          ? "bg-primary/10 text-primary"
                          : "bg-accent/10 text-accent",
                    )}
                  >
                    {gap.priority} Priority
                  </span>
                </div>

                <div className="space-y-4 sm:space-y-6">
                  <div className="flex justify-between text-sm font-bold">
                    <span className="text-white/40 uppercase tracking-widest text-[9px] sm:text-[10px]">
                      Proficiency Gap
                    </span>
                    <span className="text-primary text-xs sm:text-sm">
                      {gap.target - gap.current}% to target
                    </span>
                  </div>
                  <div className="h-2.5 sm:h-3 bg-white/5 rounded-full overflow-hidden relative">
                    <div className="absolute inset-y-0 left-0 bg-white/10 w-full" />
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${gap.current}%` }}
                      className="absolute inset-y-0 left-0 bg-primary/40 rounded-full"
                    />
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${gap.target}%` }}
                      className="absolute inset-y-0 left-0 border-r-2 border-primary shadow-[0_0_15px_rgba(59,130,246,0.5)]"
                    />
                  </div>
                  <div className="flex justify-between text-[9px] sm:text-[10px] font-bold text-white/20 uppercase tracking-widest">
                    <span>Current: {gap.current}%</span>
                    <span>Target: {gap.target}%</span>
                  </div>
                </div>

                <div className="p-4 sm:p-6 rounded-2xl bg-primary/5 border border-primary/10 flex items-start gap-3 sm:gap-4">
                  <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-primary shrink-0" />
                  <p className="text-xs sm:text-sm text-white/60 leading-relaxed italic">
                    "{gap.impactNote}"
                  </p>
                </div>
              </div>

              {/* Right: Resources */}
              <div className="flex-1 space-y-4 sm:space-y-6">
                <div className="flex items-center justify-between">
                  <h4 className="text-[10px] sm:text-sm font-bold text-white/40 uppercase tracking-widest flex items-center gap-2">
                    <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    Curated Learning Path
                  </h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                  {gap.resources.map((res: any, j: number) => (
                    <a
                      key={j}
                      href={res.url || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-4 sm:p-6 rounded-2xl bg-white/5 border border-white/5 hover:border-primary/30 transition-all group flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform shrink-0">
                          {res.type === "Course" ? (
                            <PlayCircle className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                          ) : (
                            <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <h5 className="text-xs sm:text-sm font-bold group-hover:text-primary transition-colors truncate">
                            {res.title}
                          </h5>
                          <p className="text-[9px] sm:text-[10px] text-white/40 uppercase tracking-wider mt-1 truncate">
                            {res.platform} • {res.type}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5 text-white/20 group-hover:text-primary transition-all group-hover:translate-x-1 group-hover:-translate-y-1 shrink-0" />
                    </a>
                  ))}
                </div>
                <div className="p-3 sm:p-4 rounded-xl bg-white/5 border border-white/5 flex items-center gap-2 sm:gap-3 text-[9px] sm:text-[10px] font-bold text-white/30 uppercase tracking-widest">
                  <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-primary shrink-0" />
                  Resources selected based on {targetRole} industry benchmarks
                </div>
              </div>
            </div>
          </motion.section>
        ))}
      </div>

      {/* Projected Impact Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="glass rounded-3xl sm:rounded-[2rem] p-6 sm:p-8 border border-primary/20 bg-primary/5 flex flex-col md:flex-row items-center justify-between gap-6"
      >
        <div className="flex items-center gap-4 sm:gap-6">
          <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-primary/20 flex items-center justify-center shrink-0">
            <Zap className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-bold">
              Projected Trajectory Impact
            </h3>
            <p className="text-sm sm:text-base text-white/60">
              {report?.projectedImpact}
            </p>
          </div>
        </div>
        <button className="w-full md:w-auto px-8 py-3 sm:py-4 bg-primary rounded-xl font-bold text-sm shadow-lg shadow-primary/20 hover:scale-105 transition-all">
          Sync with Career Roadmap
        </button>
      </motion.div>
    </div>
  );
}

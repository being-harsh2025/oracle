import React, { useState } from 'react';
import { BrainCircuit, LogIn, Sparkles, ShieldCheck, Zap, TrendingUp } from 'lucide-react';
import { loginWithGoogle } from '../firebase';
import { motion } from 'motion/react';

export function Auth() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await loginWithGoogle();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to sign in with Google');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
      {/* Left Side: Branding & Visuals */}
      <div className="lg:w-1/2 relative p-8 sm:p-12 flex flex-col justify-between overflow-hidden min-h-[40vh] lg:min-h-screen">
        <div className="absolute inset-0 oracle-gradient opacity-10 blur-3xl -z-10" />
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/20 rounded-full blur-3xl -z-10" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-secondary/20 rounded-full blur-3xl -z-10" />

        <div className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl oracle-gradient flex items-center justify-center shadow-lg shadow-primary/20">
            <BrainCircuit className="text-white w-6 h-6 sm:w-7 sm:h-7" />
          </div>
          <h1 className="text-xl sm:text-2xl font-display font-bold tracking-tighter">THE ORACLE</h1>
        </div>

        <div className="relative z-10 max-w-lg mt-8 lg:mt-0">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-5xl lg:text-7xl font-display font-bold leading-tight mb-4 sm:mb-8"
          >
            Predict Your <span className="text-gradient">Future</span>.
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg sm:text-xl text-white/60 leading-relaxed mb-8 sm:mb-12"
          >
            The world's first AI-driven career intelligence platform. Map your DNA, close your gaps, and land your dream role.
          </motion.p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            {[
              { icon: TrendingUp, label: 'Trajectory Analysis' },
              { icon: Zap, label: 'Skill Gap Mapping' },
              { icon: ShieldCheck, label: 'Technical DNA' },
              { icon: Sparkles, label: 'Market Intelligence' },
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
                className="flex items-center gap-3 text-white/40"
              >
                <feature.icon className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                <span className="text-xs sm:text-sm font-medium">{feature.label}</span>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-white/30 text-[10px] sm:text-xs font-medium mt-8 lg:mt-0">
          © 2026 The Oracle Intelligence Systems. All rights reserved.
        </div>
      </div>

      {/* Right Side: Auth Form */}
      <div className="lg:w-1/2 flex items-center justify-center p-4 sm:p-8 bg-sidebar/50 backdrop-blur-sm border-t lg:border-t-0 lg:border-l border-glass-border min-h-[60vh] lg:min-h-screen">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass rounded-[2rem] p-8 sm:p-12 max-w-md w-full shadow-2xl"
        >
          <div className="text-center mb-8 sm:mb-10">
            <h3 className="text-2xl sm:text-3xl font-display font-bold mb-3">Welcome Back</h3>
            <p className="text-sm sm:text-base text-white/40">Enter the Oracle to synchronize your career trajectory.</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-sm flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-red-500" />
              {error}
            </div>
          )}

          <div className="space-y-4">
            <button 
              onClick={handleLogin}
              disabled={loading}
              className="w-full py-4 bg-white text-black hover:bg-white/90 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-3 shadow-lg shadow-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
              ) : (
                <>
                  <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
                  Continue with Google
                </>
              )}
            </button>

            <div className="relative py-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/5"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-4 text-white/20 font-bold tracking-widest">Secure Access</span>
              </div>
            </div>

            <p className="text-center text-xs text-white/30 leading-relaxed">
              By continuing, you agree to The Oracle's <span className="text-white/50 hover:text-primary cursor-pointer underline">Terms of Service</span> and <span className="text-white/50 hover:text-primary cursor-pointer underline">Privacy Policy</span>.
            </p>
          </div>

          <div className="mt-12 pt-8 border-t border-white/5 text-center">
            <p className="text-sm text-white/40">
              New to the Oracle? <span className="text-primary font-bold hover:underline cursor-pointer">Request Access</span>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

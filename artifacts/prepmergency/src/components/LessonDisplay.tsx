import { motion } from "framer-motion";
import type { LessonPlan } from "@workspace/api-client-react";
import { Clock, CheckCircle2, Info, Mic, Shield, Zap } from "lucide-react";

interface LessonDisplayProps {
  plan: LessonPlan;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 280, damping: 22 } }
};

export function LessonDisplay({ plan }: LessonDisplayProps) {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="w-full max-w-3xl mx-auto space-y-4"
    >
      {/* Title */}
      <motion.div variants={itemVariants} className="text-center pb-2">
        <p className="text-sm font-semibold tracking-widest uppercase text-primary mb-2">Your Emergency Plan</p>
        <h2 className="text-3xl md:text-4xl font-display font-black text-foreground leading-tight">
          {plan.title}
        </h2>
      </motion.div>

      {/* Opening Script — most important, always first */}
      <motion.div variants={itemVariants} className="bg-primary text-primary-foreground rounded-2xl p-6 shadow-xl shadow-primary/30">
        <div className="flex items-center gap-2 mb-3 opacity-80">
          <Mic className="w-4 h-4" />
          <span className="text-sm font-bold tracking-wider uppercase">Say This Now — Word for Word</span>
        </div>
        <blockquote className="text-lg md:text-xl leading-relaxed font-medium">
          "{plan.openingScript}"
        </blockquote>
      </motion.div>

      {/* Authority Tip */}
      <motion.div variants={itemVariants} className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-2xl p-5 flex gap-4">
        <div className="flex-shrink-0 w-9 h-9 bg-amber-400 rounded-xl flex items-center justify-center">
          <Shield className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="text-sm font-bold text-amber-800 dark:text-amber-400 uppercase tracking-wider mb-1">Authority Tip</p>
          <p className="text-foreground/80 text-sm leading-relaxed">{plan.authorityTip}</p>
        </div>
      </motion.div>

      {/* Teacher Instructions */}
      <motion.div variants={itemVariants} className="bg-card border border-border rounded-2xl p-6 shadow-sm">
        <h3 className="font-display font-bold text-lg text-foreground mb-5">What To Do</h3>
        <ol className="space-y-4">
          {plan.teacherInstructions.map((step, i) => (
            <li key={i} className="flex gap-4">
              <span className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/10 text-primary font-bold text-sm flex items-center justify-center mt-0.5">
                {i + 1}
              </span>
              <p className="text-foreground/85 leading-snug text-[15px]">{step}</p>
            </li>
          ))}
        </ol>
      </motion.div>

      {/* Timing + Extension in a 2-col grid */}
      <div className="grid sm:grid-cols-2 gap-4">
        {/* Timeline */}
        <motion.div variants={itemVariants} className="bg-card border border-border rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-primary" />
            <h3 className="font-display font-bold text-base text-foreground">Timing</h3>
          </div>
          <div className="space-y-3">
            {plan.timingBreakdown.map((seg, i) => (
              <div key={i} className="flex gap-3 text-sm">
                <span className="flex-shrink-0 font-bold text-primary w-12 tabular-nums">{seg.duration}</span>
                <div>
                  <span className="font-semibold text-foreground/60 block text-xs uppercase tracking-wider">{seg.phase}</span>
                  <span className="text-foreground/75">{seg.activity}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Extension */}
        <motion.div variants={itemVariants} className="bg-card border border-border rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-primary" />
            <h3 className="font-display font-bold text-base text-foreground">If They Finish Early</h3>
          </div>
          <p className="text-foreground/75 text-sm leading-relaxed">{plan.extension}</p>

          <div className="mt-5 pt-4 border-t border-border">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="w-4 h-4 text-green-500" />
              <h4 className="font-semibold text-sm text-foreground">Learner Output</h4>
            </div>
            <p className="text-foreground/70 text-sm leading-relaxed">{plan.learnerOutput}</p>
          </div>
        </motion.div>
      </div>

      {/* Why It Works — subtle, at the bottom */}
      <motion.div variants={itemVariants} className="flex gap-3 px-1 pb-2">
        <Info className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-0.5" />
        <p className="text-muted-foreground text-sm leading-relaxed">{plan.whyItWorks}</p>
      </motion.div>
    </motion.div>
  );
}

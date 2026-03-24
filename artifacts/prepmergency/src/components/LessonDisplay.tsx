import { motion } from "framer-motion";
import type { LessonPlan } from "@workspace/api-client-react";
import { Lightbulb, Clock, CheckCircle2, BookOpen, Presentation, Info } from "lucide-react";

interface LessonDisplayProps {
  plan: LessonPlan;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export function LessonDisplay({ plan }: LessonDisplayProps) {
  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="w-full max-w-4xl mx-auto space-y-8 mt-8"
    >
      {/* Header Card */}
      <motion.div variants={itemVariants} className="bg-card rounded-3xl p-8 md:p-10 shadow-xl shadow-primary/5 border border-border">
        <div className="flex items-center gap-3 mb-4 text-primary">
          <Presentation className="w-6 h-6" />
          <span className="font-semibold tracking-wider uppercase text-sm">Emergency Lesson Plan</span>
        </div>
        <h2 className="text-3xl md:text-5xl font-display font-black text-foreground leading-tight mb-8">
          {plan.title}
        </h2>

        {/* Opening Scenario */}
        <div className="bg-primary/5 border-l-4 border-primary p-6 md:p-8 rounded-r-2xl">
          <h3 className="flex items-center gap-2 font-display font-bold text-xl text-primary mb-3">
            <Lightbulb className="w-5 h-5" /> Opening Scenario (The Hook)
          </h3>
          <p className="text-foreground/80 leading-relaxed text-lg">
            {plan.openingScenario}
          </p>
        </div>
      </motion.div>

      <div className="grid md:grid-cols-12 gap-8">
        {/* Left Column: Instructions & Details */}
        <div className="md:col-span-8 space-y-8">
          {/* Instructions */}
          <motion.div variants={itemVariants} className="bg-card rounded-3xl p-8 md:p-10 shadow-xl shadow-black/5 border border-border">
            <h3 className="flex items-center gap-2 font-display font-bold text-2xl text-foreground mb-6 pb-4 border-b border-border/50">
              <BookOpen className="w-6 h-6 text-primary" /> Step-by-Step Instructions
            </h3>
            <div className="space-y-6">
              {plan.teacherInstructions.map((instruction, index) => (
                <div key={index} className="flex gap-4 group">
                  <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                    {index + 1}
                  </div>
                  <p className="text-foreground/80 leading-relaxed pt-1">
                    {instruction}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Learner Output & Why it Works */}
          <motion.div variants={itemVariants} className="grid sm:grid-cols-2 gap-6">
            <div className="bg-card rounded-3xl p-6 shadow-xl shadow-black/5 border border-border">
              <h3 className="flex items-center gap-2 font-display font-bold text-lg text-foreground mb-3">
                <CheckCircle2 className="w-5 h-5 text-green-500" /> Learner Output
              </h3>
              <p className="text-foreground/70 text-sm leading-relaxed">
                {plan.learnerOutput}
              </p>
            </div>
            
            <div className="bg-card rounded-3xl p-6 shadow-xl shadow-black/5 border border-border">
              <h3 className="flex items-center gap-2 font-display font-bold text-lg text-foreground mb-3">
                <Info className="w-5 h-5 text-accent" /> Why It Works
              </h3>
              <p className="text-foreground/70 text-sm leading-relaxed">
                {plan.whyItWorks}
              </p>
            </div>
          </motion.div>
        </div>

        {/* Right Column: Timing Breakdown */}
        <motion.div variants={itemVariants} className="md:col-span-4">
          <div className="bg-card rounded-3xl p-6 shadow-xl shadow-black/5 border border-border sticky top-8">
            <h3 className="flex items-center gap-2 font-display font-bold text-xl text-foreground mb-6 pb-4 border-b border-border/50">
              <Clock className="w-5 h-5 text-primary" /> 30-Min Timeline
            </h3>
            
            <div className="space-y-5">
              {plan.timingBreakdown.map((segment, index) => (
                <div key={index} className="relative pl-6 pb-5 border-l-2 border-border last:border-l-transparent last:pb-0">
                  <div className="absolute w-3 h-3 bg-background border-2 border-primary rounded-full -left-[7px] top-1" />
                  <span className="inline-block px-2.5 py-1 rounded-md bg-secondary text-secondary-foreground text-xs font-bold uppercase tracking-wider mb-2">
                    {segment.duration}
                  </span>
                  <p className="text-foreground/80 text-sm leading-relaxed">
                    {segment.activity}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

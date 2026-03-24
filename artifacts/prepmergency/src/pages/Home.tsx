import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Siren, Loader2, Zap, RotateCcw } from "lucide-react";
import { useGenerateLesson, useChaosLesson, type LessonPlan } from "@workspace/api-client-react";

import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { LessonDisplay } from "@/components/LessonDisplay";
import { getRandomOfflineLesson } from "@/lib/offline-library";

const formSchema = z.object({
  timeAvailable: z.enum(["20", "30", "45"]),
  energyLevel: z.enum(["calm", "moderate", "high"]),
});

export default function Home() {
  const [lesson, setLesson] = useState<LessonPlan | null>(null);
  const [apiError, setApiError] = useState(false);

  const { mutate: generateLesson, isPending: isGenerating } = useGenerateLesson({
    mutation: {
      onSuccess: (data) => {
        setLesson(data);
        setApiError(false);
        setTimeout(() => {
          document.getElementById("lesson-result")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      },
      onError: () => {
        setApiError(true);
        setLesson(getRandomOfflineLesson());
        setTimeout(() => {
          document.getElementById("lesson-result")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      },
    },
  });

  const { mutate: chaosLesson, isPending: isChaosPending } = useChaosLesson({
    mutation: {
      onSuccess: (data) => {
        setLesson(data);
        setApiError(false);
        setTimeout(() => {
          document.getElementById("lesson-result")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      },
      onError: () => {
        setApiError(true);
        setLesson(getRandomOfflineLesson());
        setTimeout(() => {
          document.getElementById("lesson-result")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      },
    },
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });

  const isPending = isGenerating || isChaosPending;

  function onSubmit(values: z.infer<typeof formSchema>) {
    setLesson(null);
    generateLesson({ data: values });
  }

  function handleChaosMode() {
    setLesson(null);
    chaosLesson();
  }

  function handleReset() {
    setLesson(null);
    setApiError(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="min-h-screen bg-background relative font-sans text-foreground">
      {/* Header */}
      <header className="w-full px-5 py-4 border-b border-border/50 bg-background/95 backdrop-blur sticky top-0 z-20">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <div className="w-9 h-9 bg-primary text-primary-foreground rounded-xl flex items-center justify-center shadow-md shadow-primary/20 flex-shrink-0">
            <Siren className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="font-display font-black text-xl tracking-tight text-foreground leading-none">
              Prep<span className="text-primary">Mergency</span>
            </h1>
            <p className="text-xs text-muted-foreground truncate">Emergency lessons for unprepared teachers</p>
          </div>
        </div>
      </header>

      <main className="px-5 py-10 max-w-2xl mx-auto">

        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-8 text-center"
        >
          <h2 className="text-3xl md:text-4xl font-display font-black tracking-tight leading-tight mb-3 text-foreground">
            You've got this.<br />
            <span className="text-primary">Let's get you a plan.</span>
          </h2>
          <p className="text-muted-foreground text-base max-w-sm mx-auto">
            30 seconds from now you'll have a complete lesson — paper and pens only.
          </p>
        </motion.div>

        {/* Chaos Mode CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="mb-6"
        >
          <button
            onClick={handleChaosMode}
            disabled={isPending}
            className="w-full group relative overflow-hidden rounded-2xl bg-foreground text-background px-6 py-5 text-left transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed shadow-xl"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <Zap className="w-4 h-4 text-amber-400 fill-amber-400" />
                  <span className="font-display font-black text-lg">Chaos Mode</span>
                </div>
                <p className="text-sm opacity-60">Already in the room? One tap, instant lesson — no setup.</p>
              </div>
              {isChaosPending ? (
                <Loader2 className="w-6 h-6 flex-shrink-0 animate-spin opacity-60" />
              ) : (
                <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-colors">
                  <Zap className="w-5 h-5 text-amber-400 fill-amber-400" />
                </div>
              )}
            </div>
          </button>
        </motion.div>

        {/* Divider */}
        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1 h-px bg-border" />
          <span className="text-xs text-muted-foreground font-medium uppercase tracking-widest">or choose your situation</span>
          <div className="flex-1 h-px bg-border" />
        </div>

        {/* Filtered Form */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="bg-card border border-border rounded-2xl p-6 shadow-sm"
        >
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="timeAvailable"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-semibold">Time Available</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-12 rounded-xl border-2">
                            <SelectValue placeholder="How long?" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="rounded-xl">
                          <SelectItem value="20">20 minutes</SelectItem>
                          <SelectItem value="30">30 minutes</SelectItem>
                          <SelectItem value="45">45 minutes</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="energyLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-semibold">Class Energy</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-12 rounded-xl border-2">
                            <SelectValue placeholder="How's the room?" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="rounded-xl">
                          <SelectItem value="calm">Calm</SelectItem>
                          <SelectItem value="moderate">Moderate</SelectItem>
                          <SelectItem value="high">High Energy</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Button
                type="submit"
                disabled={isPending}
                className="w-full h-13 text-base font-bold rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-200 hover:-translate-y-0.5"
              >
                {isGenerating ? (
                  <><Loader2 className="w-5 h-5 mr-2 animate-spin" />Building your plan...</>
                ) : (
                  "⚡ Generate Emergency Lesson"
                )}
              </Button>
            </form>
          </Form>
        </motion.div>

        {/* Result */}
        <AnimatePresence mode="wait">
          {lesson && (
            <motion.div
              id="lesson-result"
              key="result"
              initial={{ opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, type: "spring", bounce: 0.3 }}
              className="mt-10"
            >
              {apiError && (
                <div className="mb-5 flex items-start gap-3 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-sm">
                  <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-amber-800 dark:text-amber-300">Couldn't reach the AI — showing an offline lesson from our library instead.</p>
                </div>
              )}

              <LessonDisplay plan={lesson} />

              <div className="mt-8 text-center">
                <Button
                  variant="outline"
                  onClick={handleReset}
                  className="rounded-full px-8 border-2 gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Generate Another
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </main>
    </div>
  );
}

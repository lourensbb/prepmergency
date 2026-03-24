import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Siren, Loader2 } from "lucide-react";
import { useGenerateLesson } from "@workspace/api-client-react";

import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LessonDisplay } from "@/components/LessonDisplay";

const formSchema = z.object({
  ageGroup: z.enum(["10-12", "13-15", "16-18"]),
  energyLevel: z.enum(["calm", "moderate", "high"]),
});

export default function Home() {
  const { mutate, isPending, data, error } = useGenerateLesson();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      // Intentionally leaving blank so user has to select
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    // API client expects { data: Payload }
    mutate({ data: values });
  }

  return (
    <div className="min-h-screen bg-background bg-hazard-stripes relative font-sans text-foreground">
      {/* Header Navigation Area */}
      <header className="absolute top-0 w-full p-4 md:p-6 z-20">
        <div className="max-w-7xl mx-auto flex items-center gap-2">
          <div className="w-10 h-10 bg-primary text-primary-foreground rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
            <Siren className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display font-black text-2xl tracking-tight text-foreground">
              Prep<span className="text-primary">Mergency</span>
            </h1>
            <p className="text-xs text-muted-foreground hidden sm:block">Emergency lessons for unprepared teachers</p>
          </div>
        </div>
      </header>

      <main className="relative z-10 px-4 pt-24 pb-20 md:pt-32 lg:pt-40 max-w-7xl mx-auto">
        
        {/* Hero Section */}
        <div className="max-w-2xl mx-auto text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-destructive/10 text-destructive font-semibold text-sm mb-6">
              <AlertTriangle className="w-4 h-4" />
              <span>For Unprepared Teachers Only</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-display font-black tracking-tight leading-tight mb-4">
              Need a lesson plan <br className="hidden md:block"/>
              <span className="text-primary">right this second?</span>
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground">
              Generate a structured 30-minute classroom activity using nothing but paper and pens. Maintain control, engage learners, and save the day.
            </p>
          </motion.div>
        </div>

        {/* Input Form Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="max-w-xl mx-auto"
        >
          <Card className="shadow-2xl shadow-primary/10 border-border overflow-hidden rounded-3xl">
            <CardContent className="p-6 md:p-8 bg-card">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                  <div className="grid sm:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="ageGroup"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base font-semibold">Age Group</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-14 text-base rounded-xl border-2 focus:ring-primary focus:border-primary transition-all">
                                <SelectValue placeholder="Select age..." />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="rounded-xl">
                              <SelectItem value="10-12">10–12 yrs (Pre-teens)</SelectItem>
                              <SelectItem value="13-15">13–15 yrs (Early teens)</SelectItem>
                              <SelectItem value="16-18">16–18 yrs (Late teens)</SelectItem>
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
                          <FormLabel className="text-base font-semibold">Class Energy Level</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-14 text-base rounded-xl border-2 focus:ring-primary focus:border-primary transition-all">
                                <SelectValue placeholder="Select energy..." />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="rounded-xl">
                              <SelectItem value="calm">Calm & Quiet</SelectItem>
                              <SelectItem value="moderate">Moderate & Focused</SelectItem>
                              <SelectItem value="high">High Energy & Restless</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {error && (
                    <div className="p-4 rounded-xl bg-destructive/10 text-destructive text-sm font-semibold border border-destructive/20 flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                      <p>Failed to generate lesson. Please try again or check your connection.</p>
                    </div>
                  )}

                  <Button 
                    type="submit" 
                    disabled={isPending}
                    className="w-full h-16 text-lg font-bold rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-xl shadow-primary/30 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all duration-300"
                  >
                    {isPending ? (
                      <>
                        <Loader2 className="w-6 h-6 mr-3 animate-spin" /> 
                        Formulating emergency plan...
                      </>
                    ) : (
                      <>
                        ⚡ Generate Emergency Lesson
                      </>
                    )}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </motion.div>

        {/* Results Section */}
        <AnimatePresence mode="wait">
          {data && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              transition={{ duration: 0.6, type: "spring", bounce: 0.4 }}
              className="mt-12 md:mt-20"
            >
              <LessonDisplay plan={data} />
              
              <div className="mt-12 text-center">
                 <Button 
                    variant="outline" 
                    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                    className="rounded-full px-8 border-2 border-border hover:border-primary/50 text-foreground"
                 >
                   Start Over
                 </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </main>
    </div>
  );
}

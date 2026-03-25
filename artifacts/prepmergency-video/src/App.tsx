import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const SCENES = [
  { id: 'hook', duration: 8000 },
  { id: 'intro', duration: 5000 },
  { id: 'solution_generate', duration: 8000 },
  { id: 'solution_results', duration: 8000 },
  { id: 'features', duration: 8000 },
  { id: 'success', duration: 7000 },
  { id: 'outro', duration: 6000 }
];

export default function App() {
  const [currentScene, setCurrentScene] = useState(0);

  useEffect(() => {
    let currentTimer: NodeJS.Timeout;
    
    const playNext = () => {
      const duration = SCENES[currentScene].duration;
      currentTimer = setTimeout(() => {
        setCurrentScene((prev) => (prev + 1) % SCENES.length);
      }, duration);
    };

    playNext();
    return () => clearTimeout(currentTimer);
  }, [currentScene]);

  return (
    <div className="w-full h-screen overflow-hidden bg-slate-950 flex items-center justify-center relative font-sans text-white">
      
      {/* Persistent Background Layer */}
      <motion.div 
        className="absolute inset-0 z-0 bg-slate-900"
        animate={{
          backgroundColor: currentScene >= 5 ? '#0f172a' : '#020617'
        }}
        transition={{ duration: 1.5 }}
      >
        <div className="absolute inset-0 bg-gradient-radial from-slate-800/30 to-transparent opacity-60" />
      </motion.div>

      {/* Video Backgrounds */}
      <div className="absolute inset-0 z-0">
        <video 
          src={`${import.meta.env.BASE_URL}chaotic-classroom.mp4`}
          autoPlay 
          muted 
          loop 
          playsInline
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-1000"
          style={{ opacity: currentScene === 0 ? 0.3 : 0 }}
        />
        <video 
          src={`${import.meta.env.BASE_URL}engaged-classroom.mp4`}
          autoPlay 
          muted 
          loop 
          playsInline
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-1000"
          style={{ opacity: currentScene === 5 ? 0.5 : 0 }}
        />
      </div>

      {/* Foreground Content */}
      <div className="relative z-10 w-full h-full">
        <AnimatePresence mode="wait">
          {currentScene === 0 && <SceneHook key="hook" />}
          {currentScene === 1 && <SceneIntro key="intro" />}
          {currentScene === 2 && <SceneGenerate key="generate" />}
          {currentScene === 3 && <SceneResults key="results" />}
          {currentScene === 4 && <SceneFeatures key="features" />}
          {currentScene === 5 && <SceneSuccess key="success" />}
          {currentScene === 6 && <SceneOutro key="outro" />}
        </AnimatePresence>
      </div>
    </div>
  );
}

// SCENE 0: THE HOOK
function SceneHook() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setStep(1), 2000),
      setTimeout(() => setStep(2), 4000),
      setTimeout(() => setStep(3), 6000),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center">
      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.h1 
            key="s0"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
            transition={{ duration: 0.8 }}
            className="font-display font-bold text-[6vw] text-center text-white text-shadow-lg"
          >
            The photocopier <span className="text-brand">is broken</span>.
          </motion.h1>
        )}
        {step === 1 && (
          <motion.h1 
            key="s1"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
            transition={{ duration: 0.8 }}
            className="font-display font-bold text-[6vw] text-center text-white text-shadow-lg"
          >
            The sub <span className="text-brand">called in sick</span>.
          </motion.h1>
        )}
        {step >= 2 && (
          <motion.div key="s2" className="text-center flex flex-col items-center">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-display font-bold text-[4vw] text-slate-300 text-shadow-md mb-4"
            >
              You have 30 kids arriving in...
            </motion.h1>
            {step === 3 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
                className="font-display font-extrabold text-[12vw] text-brand text-shadow-lg leading-none"
              >
                2 MIN
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// SCENE 1: TITLE
function SceneIntro() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.8, rotateX: 45 }}
        animate={{ opacity: 1, scale: 1, rotateX: 0 }}
        exit={{ opacity: 0, scale: 1.5, filter: 'blur(20px)' }}
        transition={{ duration: 1.2, type: "spring", stiffness: 100 }}
        className="text-center"
      >
        <h1 className="font-display font-extrabold text-[10vw] tracking-tighter leading-none">
          Prep<span className="text-brand">Mergency</span>
        </h1>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 1 }}
          className="mt-6 flex flex-col items-center gap-2"
        >
          <div className="h-1 w-32 bg-brand rounded-full mb-4" />
          <p className="text-[3vw] text-slate-300 font-medium tracking-wide">
            Emergency lessons.
          </p>
          <p className="text-[3vw] text-slate-300 font-medium tracking-wide">
            60 Seconds. No prep.
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}

// SCENE 2: GENERATE UI MOCKUP
function SceneGenerate() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setStep(1), 1500),
      setTimeout(() => setStep(2), 3000),
      setTimeout(() => setStep(3), 4500),
      setTimeout(() => setStep(4), 6000),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <div className="absolute inset-0 flex items-center justify-center gap-[10vw]">
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -50 }}
        className="w-[30vw]"
      >
        <h2 className="font-display font-bold text-[4vw] leading-tight mb-4">
          Instant <br/><span className="text-brand">Generation</span>
        </h2>
        <p className="text-slate-400 text-[1.5vw]">Just pick your parameters and let AI do the heavy lifting.</p>
      </motion.div>

      {/* Mobile Phone Mockup */}
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: -100, opacity: 0 }}
        transition={{ type: "spring", stiffness: 100, damping: 20 }}
        className="w-[25vw] h-[50vw] bg-slate-900 rounded-[3vw] border-[0.5vw] border-slate-700 shadow-2xl relative overflow-hidden flex flex-col"
      >
        <div className="bg-slate-800 h-[10%] flex items-center justify-center font-display font-bold text-[1.5vw] text-white border-b border-slate-700">
          New Lesson
        </div>
        <div className="p-[2vw] flex flex-col gap-[2vw] flex-1">
          <motion.div 
            className="bg-slate-800 rounded-xl p-[1.5vw] border border-slate-700"
            animate={{ borderColor: step >= 1 ? '#F04E23' : '#334155' }}
          >
            <div className="text-[1vw] text-slate-400 mb-1">Subject</div>
            <div className="text-[1.5vw] font-medium">{step >= 1 ? 'Science' : '...'}</div>
          </motion.div>

          <motion.div 
            className="bg-slate-800 rounded-xl p-[1.5vw] border border-slate-700"
            animate={{ borderColor: step >= 2 ? '#F04E23' : '#334155' }}
          >
            <div className="text-[1vw] text-slate-400 mb-1">Grade Level</div>
            <div className="text-[1.5vw] font-medium">{step >= 2 ? 'Grade 4' : '...'}</div>
          </motion.div>

          <motion.div 
            className="bg-slate-800 rounded-xl p-[1.5vw] border border-slate-700"
            animate={{ borderColor: step >= 3 ? '#F04E23' : '#334155' }}
          >
            <div className="text-[1vw] text-slate-400 mb-1">Energy Level</div>
            <div className="text-[1.5vw] font-medium">{step >= 3 ? 'Low (Quiet)' : '...'}</div>
          </motion.div>

          <div className="mt-auto">
            <motion.div
              animate={{ 
                scale: step >= 4 ? [1, 0.95, 1] : 1,
                backgroundColor: step >= 4 ? '#d9411c' : '#F04E23'
              }}
              className="bg-brand text-white text-center py-[1.5vw] rounded-xl font-bold text-[1.5vw]"
            >
              Generate Now
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// SCENE 3: RESULTS UI MOCKUP
function SceneResults() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setStep(1), 500),
      setTimeout(() => setStep(2), 1500),
      setTimeout(() => setStep(3), 2500),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center">
      <motion.h2 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="font-display font-bold text-[4vw] mb-[4vw]"
      >
        Choose from <span className="text-brand">3 Options</span>
      </motion.h2>

      <div className="flex gap-[3vw] w-[80vw]">
        {/* Option 1 */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: step >= 1 ? 1 : 0, y: step >= 1 ? 0 : 50 }}
          transition={{ type: "spring" }}
          className="flex-1 bg-slate-800 p-[2vw] rounded-[2vw] border-2 border-brand relative"
        >
          <div className="absolute -top-[1.5vw] left-[2vw] bg-brand text-white px-[1vw] py-[0.5vw] rounded-lg text-[1vw] font-bold">
            AI Generated
          </div>
          <h3 className="font-bold text-[1.8vw] mb-2 mt-2">Silent Space Station</h3>
          <p className="text-[1.2vw] text-slate-400">Students draw their own space station modules in silence.</p>
        </motion.div>

        {/* Option 2 */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: step >= 2 ? 1 : 0, y: step >= 2 ? 0 : 50 }}
          transition={{ type: "spring" }}
          className="flex-1 bg-slate-800 p-[2vw] rounded-[2vw] border border-slate-600 relative"
        >
          <div className="absolute -top-[1.5vw] left-[2vw] bg-blue-600 text-white px-[1vw] py-[0.5vw] rounded-lg text-[1vw] font-bold">
            Community #1
          </div>
          <h3 className="font-bold text-[1.8vw] mb-2 mt-2">Nature Walk Finders</h3>
          <p className="text-[1.2vw] text-slate-400">Identify 5 different leaf types in the school yard.</p>
        </motion.div>

        {/* Option 3 */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: step >= 3 ? 1 : 0, y: step >= 3 ? 0 : 50 }}
          transition={{ type: "spring" }}
          className="flex-1 bg-slate-800 p-[2vw] rounded-[2vw] border border-slate-600 relative"
        >
          <div className="absolute -top-[1.5vw] left-[2vw] bg-blue-600 text-white px-[1vw] py-[0.5vw] rounded-lg text-[1vw] font-bold">
            Community #2
          </div>
          <h3 className="font-bold text-[1.8vw] mb-2 mt-2">Origami Physics</h3>
          <p className="text-[1.2vw] text-slate-400">Build paper planes and measure flight distances.</p>
        </motion.div>
      </div>
    </div>
  );
}

// SCENE 4: FEATURES
function SceneFeatures() {
  const features = [
    { title: "Offline Library", desc: "No WiFi? No problem." },
    { title: "Share Instantly", desc: "Public links for colleagues." },
    { title: "Print Ready", desc: "Save as PDF instantly." },
    { title: "Native App Feel", desc: "Installable PWA." }
  ];

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-slate-900">
      {/* Background drifting shapes */}
      <motion.div 
        animate={{ rotate: 360 }} 
        transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
        className="absolute w-[80vw] h-[80vw] border-[1px] border-slate-800 rounded-full opacity-20"
      />
      <motion.div 
        animate={{ rotate: -360 }} 
        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        className="absolute w-[60vw] h-[60vw] border-[1px] border-slate-700 rounded-full opacity-20"
      />

      <div className="grid grid-cols-2 gap-[4vw] w-[70vw] relative z-10">
        {features.map((feat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ delay: i * 0.4, type: "spring", stiffness: 100 }}
            className="bg-slate-800/80 backdrop-blur-md p-[3vw] rounded-[2vw] border border-slate-700 flex flex-col items-center text-center"
          >
            <div className="w-[4vw] h-[4vw] bg-brand/20 rounded-full flex items-center justify-center mb-4">
              <div className="w-[1.5vw] h-[1.5vw] bg-brand rounded-full" />
            </div>
            <h3 className="font-display text-[2.5vw] font-bold text-white mb-2">{feat.title}</h3>
            <p className="text-slate-400 text-[1.5vw]">{feat.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// SCENE 5: SUCCESS
function SceneSuccess() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <motion.div
        initial={{ scale: 1.5, opacity: 0, filter: 'blur(20px)' }}
        animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
        className="text-center bg-slate-900/70 p-[6vw] rounded-[3vw] backdrop-blur-xl border border-slate-700 shadow-2xl"
      >
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1, duration: 0.8 }}
        >
          <h2 className="font-display font-bold text-[8vw] text-white text-shadow-lg leading-none">
            Class <span className="text-emerald-400">Engaged</span>.
          </h2>
          <p className="text-[3vw] text-slate-300 mt-4 font-medium">Crisis averted.</p>
        </motion.div>
      </motion.div>
    </div>
  );
}

// SCENE 6: OUTRO
function SceneOutro() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-brand text-white overflow-hidden">
      {/* Background ripple effect */}
      <motion.div
        initial={{ scale: 0, opacity: 1 }}
        animate={{ scale: 4, opacity: 0 }}
        transition={{ duration: 3, ease: "easeOut" }}
        className="absolute w-[50vw] h-[50vw] bg-white rounded-full mix-blend-overlay"
      />

      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, type: "spring", damping: 15 }}
        className="text-center relative z-10"
      >
        <h1 className="font-display font-extrabold text-[12vw] tracking-tighter text-white mb-6 leading-none">
          PrepMergency
        </h1>
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 1.5, type: "spring", stiffness: 200 }}
          className="bg-white text-brand px-[4vw] py-[2vw] rounded-full font-bold text-[3vw] shadow-2xl inline-block"
        >
          Save your sanity.
        </motion.div>
      </motion.div>
    </div>
  );
}
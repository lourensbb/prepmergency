import { useState, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";

const BASE = import.meta.env.BASE_URL;

const SCENES = [
  { id: "hook", duration: 9000 },
  { id: "intro", duration: 6000 },
  { id: "solution_generate", duration: 10000 },
  { id: "solution_results", duration: 9000 },
  { id: "features", duration: 9000 },
  { id: "success", duration: 8000 },
  { id: "outro", duration: 7000 },
];

export function ExplainerVideo() {
  const [currentScene, setCurrentScene] = useState(0);
  const [needsTap, setNeedsTap] = useState(false);
  const [started, setStarted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.play()
      .then(() => {
        setStarted(true);
      })
      .catch(() => {
        setNeedsTap(true);
      });
  }, []);

  const handleTap = () => {
    if (!audioRef.current) return;
    audioRef.current.play()
      .then(() => {
        setStarted(true);
        setNeedsTap(false);
      })
      .catch(() => {
        // Keep overlay visible so user can try again
      });
  };

  useEffect(() => {
    if (!started) return;
    if (currentScene === SCENES.length - 1) return;
    const t = setTimeout(() => {
      setCurrentScene((prev) => prev + 1);
    }, SCENES[currentScene].duration);
    return () => clearTimeout(t);
  }, [currentScene, started]);

  return (
    <div
      style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
      className="w-screen h-screen overflow-hidden bg-slate-950 flex items-center justify-center relative text-white"
    >
      <link
        href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800;900&display=swap"
        rel="stylesheet"
      />

      <audio ref={audioRef} src={`${BASE}voiceover.mp3`} preload="auto" />

      {needsTap && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 z-50 flex flex-col items-center justify-center cursor-pointer"
          style={{ background: "rgba(2,6,23,0.92)", backdropFilter: "blur(12px)" }}
          onClick={handleTap}
        >
          <motion.div
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            className="rounded-full flex items-center justify-center mb-6"
            style={{ width: "10vw", height: "10vw", background: "#F04E23" }}
          >
            <svg width="40%" height="40%" viewBox="0 0 24 24" fill="white">
              <path d="M8 5v14l11-7z" />
            </svg>
          </motion.div>
          <p className="font-bold text-white" style={{ fontSize: "3vw" }}>Tap anywhere to play</p>
        </motion.div>
      )}

      {/* Persistent background */}
      <motion.div
        className="absolute inset-0 z-0"
        animate={{ backgroundColor: currentScene >= 5 ? "#0f172a" : "#020617" }}
        transition={{ duration: 1.5 }}
      />

      {/* Video backgrounds */}
      <div className="absolute inset-0 z-0">
        <video
          src={`${BASE}chaotic-classroom.mp4`}
          autoPlay muted loop playsInline
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-1000"
          style={{ opacity: currentScene === 0 ? 0.35 : 0 }}
        />
        <video
          src={`${BASE}engaged-classroom.mp4`}
          autoPlay muted loop playsInline
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-1000"
          style={{ opacity: currentScene === 5 ? 0.5 : 0 }}
        />
      </div>

      {/* Floating accent orb */}
      <motion.div
        className="absolute w-[40vw] h-[40vw] rounded-full pointer-events-none z-0"
        style={{ background: "radial-gradient(circle, rgba(240,78,35,0.12) 0%, transparent 70%)" }}
        animate={{ x: currentScene % 2 === 0 ? "10vw" : "-10vw", y: currentScene % 3 === 0 ? "5vh" : "-5vh" }}
        transition={{ duration: 3, ease: "easeInOut" }}
      />

      {/* Scene content */}
      <div className="relative z-10 w-full h-full">
        <AnimatePresence mode="wait">
          {currentScene === 0 && <SceneHook key="hook" started={started} />}
          {currentScene === 1 && <SceneIntro key="intro" />}
          {currentScene === 2 && <SceneGenerate key="generate" started={started} />}
          {currentScene === 3 && <SceneResults key="results" started={started} />}
          {currentScene === 4 && <SceneFeatures key="features" />}
          {currentScene === 5 && <SceneSuccess key="success" />}
          {currentScene === 6 && <SceneOutro key="outro" />}
        </AnimatePresence>
      </div>

      {/* Scene dots */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-20">
        {SCENES.map((_, i) => (
          <div
            key={i}
            className="w-2 h-2 rounded-full transition-all duration-500"
            style={{
              background: i === currentScene ? "#F04E23" : "rgba(255,255,255,0.25)",
              transform: i === currentScene ? "scale(1.4)" : "scale(1)",
            }}
          />
        ))}
      </div>
    </div>
  );
}

function SceneHook({ started }: { started: boolean }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!started) return;
    const ts = [
      setTimeout(() => setStep(1), 2500),
      setTimeout(() => setStep(2), 5000),
      setTimeout(() => setStep(3), 7000),
    ];
    return () => ts.forEach(clearTimeout);
  }, [started]);

  return (
    <motion.div
      className="absolute inset-0 flex flex-col items-center justify-center px-8"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.6 }}
    >
      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.h1 key="p0" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30, filter: "blur(8px)" }}
            transition={{ duration: 0.7 }} className="text-[6vw] font-black text-center leading-tight">
            The photocopier <span style={{ color: "#F04E23" }}>is broken</span>.
          </motion.h1>
        )}
        {step === 1 && (
          <motion.h1 key="p1" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30, filter: "blur(8px)" }}
            transition={{ duration: 0.7 }} className="text-[6vw] font-black text-center leading-tight">
            The sub <span style={{ color: "#F04E23" }}>called in sick</span>.
          </motion.h1>
        )}
        {step === 2 && (
          <motion.h1 key="p2" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30, filter: "blur(8px)" }}
            transition={{ duration: 0.7 }} className="text-[4.5vw] font-bold text-slate-300 text-center">
            You have 30 kids arriving in...
          </motion.h1>
        )}
        {step === 3 && (
          <motion.div key="p3" className="text-center flex flex-col items-center gap-4">
            <p className="text-[3vw] text-slate-400 font-semibold">You have 30 kids arriving in...</p>
            <motion.div initial={{ scale: 0, rotate: -10 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 200, damping: 12 }}
              className="text-[16vw] font-black leading-none" style={{ color: "#F04E23" }}>
              2 MIN
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function SceneIntro() {
  return (
    <motion.div className="absolute inset-0 flex flex-col items-center justify-center"
      style={{ background: "rgba(15,23,42,0.85)", backdropFilter: "blur(12px)" }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.1, filter: "blur(20px)" }}
      transition={{ duration: 0.8 }}>
      <motion.div initial={{ opacity: 0, scale: 0.8, rotateX: 30 }} animate={{ opacity: 1, scale: 1, rotateX: 0 }}
        transition={{ duration: 1.2, type: "spring", stiffness: 80 }} className="text-center">
        <h1 className="font-black leading-none tracking-tighter" style={{ fontSize: "12vw" }}>
          Prep<span style={{ color: "#F04E23" }}>Mergency</span>
        </h1>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.8 }}
          className="mt-6 flex flex-col items-center gap-3">
          <div className="h-1 w-32 rounded-full" style={{ background: "#F04E23" }} />
          <p className="text-slate-300 font-semibold" style={{ fontSize: "3vw" }}>Emergency lessons. 60 seconds. No prep.</p>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

function SceneGenerate({ started }: { started: boolean }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!started) return;
    const ts = [
      setTimeout(() => setStep(1), 1500),
      setTimeout(() => setStep(2), 3500),
      setTimeout(() => setStep(3), 5500),
      setTimeout(() => setStep(4), 7500),
    ];
    return () => ts.forEach(clearTimeout);
  }, [started]);

  return (
    <motion.div className="absolute inset-0 flex items-center justify-center gap-[8vw] px-[5vw]"
      initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60 }}
      transition={{ duration: 0.7 }}>
      <div className="w-[30vw]">
        <h2 className="font-black leading-tight mb-4" style={{ fontSize: "4.5vw" }}>
          Instant<br /><span style={{ color: "#F04E23" }}>Generation</span>
        </h2>
        <p className="text-slate-400" style={{ fontSize: "1.6vw" }}>Pick your parameters and let AI do the heavy lifting.</p>
      </div>
      <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 90, damping: 18 }}
        className="bg-slate-900 rounded-[3vw] border border-slate-700 shadow-2xl flex flex-col overflow-hidden"
        style={{ width: "25vw", height: "50vw" }}>
        <div className="bg-slate-800 flex items-center justify-center font-bold border-b border-slate-700" style={{ height: "10%", fontSize: "1.5vw" }}>
          New Lesson
        </div>
        <div className="flex flex-col gap-[2vw] p-[2vw] flex-1">
          {[
            { label: "Subject", value: "Science", active: step >= 1 },
            { label: "Grade Level", value: "Grade 4", active: step >= 2 },
            { label: "Energy Level", value: "Low (Quiet)", active: step >= 3 },
          ].map((f) => (
            <motion.div key={f.label} className="bg-slate-800 rounded-xl p-[1.5vw] border"
              animate={{ borderColor: f.active ? "#F04E23" : "#334155" }}>
              <div className="text-slate-400" style={{ fontSize: "1vw" }}>{f.label}</div>
              <div className="font-semibold" style={{ fontSize: "1.5vw" }}>{f.active ? f.value : "..."}</div>
            </motion.div>
          ))}
          <div className="mt-auto">
            <motion.div className="text-white text-center font-bold rounded-xl"
              style={{ background: "#F04E23", padding: "1.5vw", fontSize: "1.5vw" }}
              animate={{ scale: step >= 4 ? [1, 0.96, 1] : 1 }}>
              Generate Now
            </motion.div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function SceneResults({ started }: { started: boolean }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!started) return;
    const ts = [
      setTimeout(() => setStep(1), 500),
      setTimeout(() => setStep(2), 1800),
      setTimeout(() => setStep(3), 3100),
    ];
    return () => ts.forEach(clearTimeout);
  }, [started]);

  const cards = [
    { tag: "AI Generated", tagColor: "#F04E23", title: "Silent Space Station", desc: "Students draw their own space station modules in silence.", border: "#F04E23", borderWidth: 2 },
    { tag: "Community #1", tagColor: "#3b82f6", title: "Nature Walk Finders", desc: "Identify 5 different leaf types in the school yard.", border: "#334155", borderWidth: 1 },
    { tag: "Community #2", tagColor: "#3b82f6", title: "Origami Physics", desc: "Build paper planes and measure flight distances.", border: "#334155", borderWidth: 1 },
  ];

  return (
    <motion.div className="absolute inset-0 flex flex-col items-center justify-center px-8"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
      <motion.h2 initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="font-black mb-[4vw] text-center" style={{ fontSize: "4vw" }}>
        Choose from <span style={{ color: "#F04E23" }}>3 Options</span>
      </motion.h2>
      <div className="flex gap-[3vw]" style={{ width: "80vw" }}>
        {cards.map((c, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 50 }} animate={{ opacity: step > i ? 1 : 0, y: step > i ? 0 : 50 }}
            transition={{ type: "spring" }} className="flex-1 bg-slate-800 rounded-[2vw] relative"
            style={{ padding: "2vw", border: `${c.borderWidth}px solid ${c.border}` }}>
            <div className="absolute rounded-lg font-bold text-white"
              style={{ top: "-1.5vw", left: "2vw", background: c.tagColor, padding: "0.4vw 1vw", fontSize: "1vw" }}>
              {c.tag}
            </div>
            <h3 className="font-bold mt-2 mb-2" style={{ fontSize: "1.8vw" }}>{c.title}</h3>
            <p className="text-slate-400" style={{ fontSize: "1.2vw" }}>{c.desc}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

function SceneFeatures() {
  const features = [
    { title: "Offline Library", desc: "No WiFi? No problem." },
    { title: "Share Instantly", desc: "Public links for colleagues." },
    { title: "Print Ready", desc: "Save as PDF instantly." },
    { title: "Works Everywhere", desc: "Installable PWA." },
  ];
  return (
    <motion.div className="absolute inset-0 flex items-center justify-center bg-slate-900"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
      <motion.div className="absolute rounded-full pointer-events-none opacity-20"
        animate={{ rotate: 360 }} transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
        style={{ width: "80vw", height: "80vw", border: "1px solid #334155" }} />
      <motion.div className="absolute rounded-full pointer-events-none opacity-15"
        animate={{ rotate: -360 }} transition={{ duration: 38, repeat: Infinity, ease: "linear" }}
        style={{ width: "55vw", height: "55vw", border: "1px solid #475569" }} />
      <div className="grid grid-cols-2 gap-[4vw] relative z-10" style={{ width: "70vw" }}>
        {features.map((f, i) => (
          <motion.div key={i} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.4, type: "spring", stiffness: 100 }}
            className="bg-slate-800/80 backdrop-blur-md rounded-[2vw] border border-slate-700 flex flex-col items-center text-center"
            style={{ padding: "3vw" }}>
            <div className="rounded-full flex items-center justify-center mb-4"
              style={{ width: "4vw", height: "4vw", background: "rgba(240,78,35,0.2)" }}>
              <div className="rounded-full" style={{ width: "1.5vw", height: "1.5vw", background: "#F04E23" }} />
            </div>
            <h3 className="font-black mb-2" style={{ fontSize: "2.5vw" }}>{f.title}</h3>
            <p className="text-slate-400" style={{ fontSize: "1.5vw" }}>{f.desc}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

function SceneSuccess() {
  return (
    <motion.div className="absolute inset-0 flex items-center justify-center"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
      <motion.div initial={{ scale: 1.4, opacity: 0, filter: "blur(20px)" }} animate={{ scale: 1, opacity: 1, filter: "blur(0px)" }}
        exit={{ scale: 0.85, opacity: 0 }} transition={{ duration: 1.4, ease: "easeOut" }}
        className="text-center rounded-[3vw] backdrop-blur-xl border border-slate-700 shadow-2xl"
        style={{ background: "rgba(15,23,42,0.75)", padding: "6vw" }}>
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1, duration: 0.8 }}>
          <h2 className="font-black leading-none" style={{ fontSize: "8vw" }}>
            Class <span style={{ color: "#34d399" }}>Engaged</span>.
          </h2>
          <p className="text-slate-300 font-semibold mt-4" style={{ fontSize: "3vw" }}>Crisis averted.</p>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

function SceneOutro() {
  return (
    <motion.div className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden text-white"
      style={{ background: "#F04E23" }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
      <motion.div initial={{ scale: 0, opacity: 1 }} animate={{ scale: 5, opacity: 0 }}
        transition={{ duration: 2.5, ease: "easeOut" }}
        className="absolute rounded-full mix-blend-overlay pointer-events-none"
        style={{ width: "50vw", height: "50vw", background: "white" }} />
      <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, type: "spring", damping: 15 }}
        className="text-center relative z-10">
        <h1 className="font-black tracking-tighter leading-none" style={{ fontSize: "11vw" }}>PrepMergency</h1>
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.5, type: "spring", stiffness: 200 }}
          className="inline-block font-bold rounded-full shadow-2xl mt-6"
          style={{ background: "white", color: "#F04E23", padding: "1.5vw 4vw", fontSize: "3vw" }}>
          Save your sanity.
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

import React, { useState, useRef, useEffect } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { streamCaiusChat } from "@/lib/caius-stream";
import { toast } from "sonner";
import MascotSlot, { type CaiusMood } from "@/components/MascotSlot";
import ChatMessage from "@/components/ChatMessage";
import { motion, AnimatePresence } from "framer-motion";

const BASE = import.meta.env.BASE_URL;

type Msg = { role: "user" | "assistant"; content: string };

const STARTERS = [
  { label: "Right… okay. I'm here. Coffee's gone cold but I'm here.", value: "I need a quick lesson starter" },
  { label: "What do you need? Lesson? Worksheet? Moral support? I do all three.", value: "Help me with a worksheet" },
  { label: "Just tell me what you need and I'll go fetch something useful.", value: "What can you do?" },
];

interface CaiusChatProps {
  variant?: "full" | "compact";
  className?: string;
}

const CaiusChat: React.FC<CaiusChatProps> = ({ variant = "full", className }) => {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [mood, setMood] = useState<CaiusMood>("idle");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const hasStarted = messages.length > 0;
  const isCompact = variant === "compact";

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isLoading) return;

    const userMsg: Msg = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);
    setMood("thinking");

    let assistantSoFar = "";
    const upsertAssistant = (chunk: string) => {
      assistantSoFar += chunk;
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last?.role === "assistant") {
          return prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: assistantSoFar } : m));
        }
        return [...prev, { role: "assistant", content: assistantSoFar }];
      });
    };

    try {
      await streamCaiusChat({
        messages: [...messages, userMsg],
        onDelta: (chunk) => upsertAssistant(chunk),
        onDone: () => {
          setIsLoading(false);
          setMood("happy");
          setTimeout(() => setMood("idle"), 3000);
        },
        onError: (error) => {
          toast.error(error);
          setIsLoading(false);
          setMood("sorry");
          setTimeout(() => setMood("idle"), 3000);
        },
      });
    } catch (e) {
      console.error(e);
      toast.error("Caius dropped his papers. Try again.");
      setIsLoading(false);
      setMood("sorry");
      setTimeout(() => setMood("idle"), 3000);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className={cn("flex flex-col", isCompact ? "h-full" : "h-screen max-w-2xl mx-auto", className)}>
      <header className="flex items-center gap-3 px-4 py-3 border-b border-border shrink-0">
        <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-primary/20">
          <img src={`${BASE}caius-happy.png`} alt="Caius" className="w-full h-full object-cover" />
        </div>
        <div>
          <h1 className="font-display text-2xl text-foreground leading-none">Caius Dent</h1>
          <p className="text-xs text-muted-foreground">PrepMergency · Educational Assistant</p>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6 min-h-0">
        <AnimatePresence mode="wait">
          {!hasStarted ? (
            <motion.div
              key="welcome"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center justify-center h-full gap-6"
            >
              <MascotSlot mood="idle" size={isCompact ? 90 : 130} bubble={false} />
              <div className="text-center space-y-3 max-w-sm">
                <h2 className={cn("font-display text-foreground", isCompact ? "text-2xl" : "text-4xl")}>
                  Hey. I'm Caius.
                </h2>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Slightly disorganised, completely on your side. Tell me what you need — a lesson plan, a worksheet,
                  an explanation, or just someone who gets it.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2 max-w-md">
                {STARTERS.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setInput(s.value);
                      inputRef.current?.focus();
                    }}
                    className="text-xs bg-secondary hover:bg-secondary/80 text-secondary-foreground px-3 py-2 rounded-full transition-colors"
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="chat"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              {messages.map((msg, i) => (
                <ChatMessage key={i} role={msg.role} content={msg.content} />
              ))}
              {isLoading && (
                <div className="flex items-start gap-3">
                  <div
                    className="w-8 h-8 rounded-full overflow-hidden border-2 border-primary/20 shrink-0"
                    style={{ animation: "mascot-tilt 2.2s ease-in-out infinite" }}
                  >
                    <img src={`${BASE}caius-thinking.png`} alt="Caius thinking" className="w-full h-full object-cover" />
                  </div>
                  <div className="rounded-2xl rounded-tl-sm px-4 py-3" style={{ background: "hsl(36 40% 93%)" }}>
                    <div className="flex gap-1.5">
                      {[0, 1, 2].map((dot) => (
                        <span
                          key={dot}
                          className="w-2 h-2 rounded-full bg-muted-foreground"
                          style={{ animation: `typing-dot 1.4s ${dot * 0.2}s ease-in-out infinite` }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="border-t border-border px-4 py-3 shrink-0">
        <div className="flex gap-2 items-end bg-card rounded-2xl border border-border px-4 py-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Tell Caius what you need…"
            rows={1}
            className={cn(
              "flex-1 resize-none bg-transparent text-sm text-foreground placeholder:text-muted-foreground",
              "focus:outline-none max-h-32"
            )}
            style={{ minHeight: "1.5rem" }}
          />
          <Button
            size="icon"
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="shrink-0 rounded-full h-9 w-9"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <p className="text-[10px] text-muted-foreground text-center mt-2">
          Caius is an AI assistant. He tries his best, but double-check important stuff.
        </p>
      </div>
    </div>
  );
};

export default CaiusChat;

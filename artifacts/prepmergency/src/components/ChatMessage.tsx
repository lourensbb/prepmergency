import React from "react";
import ReactMarkdown from "react-markdown";
import { cn } from "@/lib/utils";

const BASE = import.meta.env.BASE_URL;

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ role, content }) => {
  const isUser = role === "user";

  return (
    <div className={cn("flex items-start gap-3", isUser && "flex-row-reverse")}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-primary/20 shrink-0">
          <img src={`${BASE}caius-happy.png`} alt="Caius" className="w-full h-full object-cover" />
        </div>
      )}
      <div
        style={
          isUser
            ? { background: "hsl(var(--primary))", color: "hsl(var(--primary-foreground))" }
            : { background: "hsl(36 40% 93%)" }
        }
        className={cn(
          "max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
          isUser ? "rounded-tr-sm" : "rounded-tl-sm text-foreground"
        )}
      >
        {isUser ? (
          <p>{content}</p>
        ) : (
          <div className="prose prose-sm prose-stone max-w-none">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;

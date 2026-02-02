"use client";
import { useEffect, useState } from "react";
import api from "@/services/api";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function ChatPreview({ botId }: { botId: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [botInfo, setBotInfo] = useState<any>(null);

  const sessionId =
    typeof window !== "undefined"
      ? localStorage.getItem(`session_${botId}`) ||
        (() => {
          const id = crypto.randomUUID();
          localStorage.setItem(`session_${botId}`, id);
          return id;
        })()
      : "";

  // Load chat history on mount
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const res = await api.get(`/chat-logs/${botId}/${sessionId}`);
        if (res.data && res.data.length > 0) {
          const history: Message[] = res.data.map((msg: any) => ({
            role: msg.role,
            content: msg.content,
          }));
          setMessages(history);
        }
      } catch (err) {
        // Ignore errors for chat history
        console.error("Failed to load chat history:", err);
      }
    };

    if (botId && sessionId) {
      loadHistory();
    }
  }, [botId, sessionId]);

  // Load bot branding (avatar + colors)
  useEffect(() => {
    const loadBot = async () => {
      try {
        const res = await api.get(`/bots/${botId}`);
        setBotInfo(res.data);
      } catch {
        // ignore
      }
    };
    if (botId) loadBot();
  }, [botId]);

  const avatarUrl = botInfo?.avatar_url as string | undefined;
  const brandPrimary = (botInfo?.brand?.primaryColor as string | undefined) || "#667eea";
  const brandSecondary = (botInfo?.brand?.secondaryColor as string | undefined) || "#764ba2";

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    setLoading(true);
    setError("");

    const userMsg: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMsg]);
    const currentInput = input;
    setInput("");

    try {
      const res = await api.post("/chat", {
        bot_id: botId,
        session_id: sessionId,
        message: currentInput,
      });

      const botMsg: Message = {
        role: "assistant",
        content: res.data.reply || "No response from bot",
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to send message");
      // Remove the user message on error
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-700">
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 text-sm">
          {error}
        </div>
      )}

      <div
        className="px-5 py-4 border-b border-gray-100 dark:border-gray-700 text-white"
        style={{ background: `linear-gradient(135deg, ${brandPrimary}, ${brandSecondary})` }}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl overflow-hidden bg-white/20 border border-white/30 flex items-center justify-center">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={avatarUrl} alt="Bot avatar" className="w-full h-full object-cover" />
            ) : (
              <span className="text-white/90">🤖</span>
            )}
          </div>
          <div className="min-w-0">
            <p className="font-semibold truncate">{botInfo?.name || "Bot"}</p>
            <p className="text-xs text-white/80">Live preview</p>
          </div>
        </div>
      </div>
      
      <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
        {messages.length === 0 && (
          <div className="text-center py-12">
            <div className="inline-block p-4 bg-gradient-to-br from-purple-100 to-indigo-100 dark:from-purple-900/30 dark:to-indigo-900/30 rounded-2xl mb-4">
              <svg className="w-12 h-12 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            </div>
            <p className="text-gray-500 dark:text-gray-400 font-medium">Start a conversation with your bot</p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Type a message below to begin</p>
          </div>
        )}
        
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${
              m.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[75%] rounded-2xl px-5 py-3 ${
                m.role === "user"
                  ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg"
                  : "bg-white dark:bg-gray-700 border-2 border-gray-100 dark:border-gray-600 shadow-md"
              }`}
            >
              <div className={`text-xs font-semibold mb-1.5 ${
                m.role === "user" ? "text-white/80" : "text-gray-500 dark:text-gray-300"
              }`}>
                {m.role === "user" ? "You" : "Bot"}
              </div>
              <div className={`whitespace-pre-wrap text-sm leading-relaxed ${
                m.role === "user" ? "text-white" : "text-gray-900 dark:text-gray-100"
              }`}>{m.content}</div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-white dark:bg-gray-700 border-2 border-gray-100 dark:border-gray-600 rounded-2xl px-5 py-3 shadow-md">
              <div className="flex items-center gap-3 text-gray-500 dark:text-gray-300">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-purple-400 dark:bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
                  <div className="w-2 h-2 bg-purple-400 dark:bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
                  <div className="w-2 h-2 bg-purple-400 dark:bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
                </div>
                <span className="text-sm font-medium">Bot is thinking...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-800">
        <div className="flex gap-3">
          <input
            className="flex-1 border-2 border-gray-200 dark:border-gray-600 rounded-xl px-5 py-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 dark:focus:ring-purple-400 focus:border-transparent transition-all"
            placeholder="Type your message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            disabled={loading}
          />
          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            className="px-8 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl transform hover:scale-105 font-semibold"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

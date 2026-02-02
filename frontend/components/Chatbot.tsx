"use client";
import { useState } from "react";
import api from "@/services/api";

export default function ChatBox({ botId }: any) {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");

  const send = async () => {
    const res = await api.post("/chat", {
      bot_id: botId,
      session_id: "preview",
      message: input,
    });

    setMessages([...messages, { role: "user", content: input }, { role: "assistant", content: res.data.reply }]);
    setInput("");
  };

  return (
    <div>
      {messages.map((m, i) => <p key={i}><b>{m.role}:</b> {m.content}</p>)}
      <input value={input} onChange={e => setInput(e.target.value)} />
      <button onClick={send}>Send</button>
    </div>
  );
}

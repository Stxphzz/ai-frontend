import { useState, useEffect, useRef } from "react";

const API = "https://ai-backend-mwan.onrender.com";

export default function App() {
  const [sessions, setSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    fetch(API + "/sessions").then(r => r.json()).then(data => {
      setSessions(data);
      if (data.length > 0) loadSession(data[0]);
    });
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const loadSession = (session) => {
    setCurrentSession(session);
    fetch(API + "/messages/" + session.id).then(r => r.json()).then(setMessages);
  };

  const newSession = () => {
    fetch(API + "/sessions", { method: "POST" }).then(r => r.json()).then(s => {
      setSessions(prev => [s, ...prev]);
      setCurrentSession(s);
      setMessages([]);
    });
  };

  const send = async () => {
    const msg = input;
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: msg }]);
    setLoading(true);
    const res = await fetch(API + "/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: msg, session_id: currentSession.id })
    });
    const data = await res.json();
    setMessages(prev => [...prev, { role: "assistant", content: data.reply }]);
    setLoading(false);
  };

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "sans-serif" }}>
      <div style={{ width: 200, background: "#f5f5f5", padding: 16, overflowY: "auto" }}>
        <button onClick={newSession} style={{ width: "100%", padding: 8, marginBottom: 12, cursor: "pointer" }}>+ 新对话</button>
        {sessions.map(s => (
          <div key={s.id} onClick={() => loadSession(s)}
            style={{ padding: 8, marginBottom: 4, cursor: "pointer", background: currentSession?.id === s.id ? "#ddd" : "transparent", borderRadius: 6 }}>
            {s.name}
          </div>
        ))}
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
          {messages.map((m, i) => (
            <div key={i} style={{ marginBottom: 12, textAlign: m.role === "user" ? "right" : "left" }}>
              <span style={{ display: "inline-block", padding: "8px 12px", borderRadius: 12,
                background: m.role === "user" ? "#007aff" : "#e5e5ea",
                color: m.role === "user" ? "white" : "black", maxWidth: "70%" }}>
                {m.content}
              </span>
            </div>
          ))}
          {loading && <div style={{ textAlign: "left" }}><span style={{ padding: "8px 12px", background: "#e5e5ea", borderRadius: 12 }}>...</span></div>}
          <div ref={bottomRef} />
        </div>
        <div style={{ padding: 16, display: "flex", gap: 8 }}>
          <input value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && send()}
            placeholder="输入消息..."
            style={{ flex: 1, padding: 10, borderRadius: 8, border: "1px solid #ddd", fontSize: 16 }} />
          <button onClick={send} style={{ padding: "10px 20px", borderRadius: 8, background: "#007aff", color: "white", border: "none", cursor: "pointer" }}>发送</button>
        </div>
      </div>
    </div>
  );
}

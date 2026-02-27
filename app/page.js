"use client";
import { useState, useRef, useEffect } from "react";

export default function Home() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "👋 Hello! I'm your Gemini AI assistant. How can I help you today?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = { role: "user", content: input };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updatedMessages }),
      });

      const data = await res.json();

      if (data.error) {
        setMessages([...updatedMessages, { role: "assistant", content: `❌ Error: ${data.error}` }]);
      } else {
        setMessages([...updatedMessages, { role: "assistant", content: data.reply }]);
      }
    } catch (err) {
      setMessages([...updatedMessages, { role: "assistant", content: "❌ Something went wrong. Please check your API key in .env.local" }]);
    }

    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div style={styles.wrapper}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <div style={styles.avatar}>✨</div>
          <div>
            <div style={styles.headerTitle}>Gemini Chatbot</div>
            <div style={styles.headerSubtitle}>Powered by Google AI Studio</div>
          </div>
        </div>
        <div style={styles.statusDot} />
      </div>

      {/* Messages */}
      <div style={styles.chatBox}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", marginBottom: 12 }}>
            {m.role === "assistant" && <div style={styles.botIcon}>🤖</div>}
            <div style={m.role === "user" ? styles.userBubble : styles.botBubble}>
              {m.content}
            </div>
          </div>
        ))}

        {loading && (
          <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: 12 }}>
            <div style={styles.botIcon}>🤖</div>
            <div style={styles.botBubble}>
              <span style={styles.typingDot}>●</span>
              <span style={{ ...styles.typingDot, animationDelay: "0.2s" }}>●</span>
              <span style={{ ...styles.typingDot, animationDelay: "0.4s" }}>●</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={styles.inputArea}>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your message... (Enter to send)"
          rows={1}
          style={styles.textarea}
        />
        <button onClick={sendMessage} disabled={loading || !input.trim()} style={styles.sendBtn}>
          ➤
        </button>
      </div>

      <style>{`
        @keyframes blink {
          0%, 80%, 100% { opacity: 0.2; }
          40% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}

const styles = {
  wrapper: {
    maxWidth: 720,
    margin: "30px auto",
    height: "90vh",
    display: "flex",
    flexDirection: "column",
    borderRadius: 16,
    overflow: "hidden",
    boxShadow: "0 0 40px rgba(99,102,241,0.3)",
    border: "1px solid rgba(255,255,255,0.08)",
    background: "#13131f",
  },
  header: {
    background: "linear-gradient(135deg, #4f46e5, #7c3aed)",
    padding: "16px 20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    fontSize: 28,
    background: "rgba(255,255,255,0.15)",
    borderRadius: "50%",
    width: 44,
    height: 44,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontWeight: 700,
    fontSize: 18,
    color: "#fff",
  },
  headerSubtitle: {
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: "50%",
    background: "#4ade80",
    boxShadow: "0 0 8px #4ade80",
  },
  chatBox: {
    flex: 1,
    overflowY: "auto",
    padding: "20px 16px",
    display: "flex",
    flexDirection: "column",
  },
  userBubble: {
    background: "linear-gradient(135deg, #4f46e5, #7c3aed)",
    color: "#fff",
    padding: "10px 16px",
    borderRadius: "18px 18px 4px 18px",
    maxWidth: "75%",
    lineHeight: 1.5,
    fontSize: 14,
    whiteSpace: "pre-wrap",
  },
  botBubble: {
    background: "#1e1e2e",
    color: "#e0e0e0",
    padding: "10px 16px",
    borderRadius: "18px 18px 18px 4px",
    maxWidth: "75%",
    lineHeight: 1.5,
    fontSize: 14,
    border: "1px solid rgba(255,255,255,0.07)",
    whiteSpace: "pre-wrap",
  },
  botIcon: {
    fontSize: 20,
    marginRight: 8,
    alignSelf: "flex-end",
  },
  typingDot: {
    display: "inline-block",
    marginRight: 3,
    animation: "blink 1.4s infinite",
    fontSize: 10,
  },
  inputArea: {
    display: "flex",
    gap: 10,
    padding: "14px 16px",
    background: "#0f0f1a",
    borderTop: "1px solid rgba(255,255,255,0.07)",
    alignItems: "flex-end",
  },
  textarea: {
    flex: 1,
    background: "#1e1e2e",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 12,
    padding: "10px 14px",
    color: "#e0e0e0",
    fontSize: 14,
    resize: "none",
    outline: "none",
    fontFamily: "inherit",
    lineHeight: 1.5,
  },
  sendBtn: {
    background: "linear-gradient(135deg, #4f46e5, #7c3aed)",
    color: "#fff",
    border: "none",
    borderRadius: 12,
    width: 44,
    height: 44,
    fontSize: 18,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
};

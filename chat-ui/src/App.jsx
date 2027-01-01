
import { useState, useRef, useEffect } from "react";

const App = () => {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Automatically scroll to the newest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  // Send message and receive streamed AI response
  const sendMessage = async () => {
    const userQuestion = question.trim();

    if (!userQuestion || isLoading) return;

    setQuestion("");
    setIsLoading(true);

    // Add user's message and an empty AI message
    setMessages((prev) => [
      ...prev,
      { role: "user", content: userQuestion },
      { role: "ai", content: "", thinking: true },
    ]);

    try {
      const response = await fetch(
        `http://localhost:8080/stream?q=${encodeURIComponent(userQuestion)}`
      );

      if (!response.ok) {
        throw new Error("Server error");
      }

      if (!response.body) {
        throw new Error("Streaming is not supported by this response.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      let aiResponse = "";
      let firstChunk = true;

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        const chunk = decoder.decode(value, { stream: true });

        aiResponse += chunk;

        // Update AI bubble immediately as text arrives
        setMessages((prev) => {
          const updated = [...prev];
          const lastMessage = updated[updated.length - 1];

          updated[updated.length - 1] = {
            ...lastMessage,
            content: aiResponse,
            thinking: false,
          };

          return updated;
        });

        firstChunk = false;
      }

      // Flush any remaining decoded characters
      aiResponse += decoder.decode();

      if (aiResponse) {
        setMessages((prev) => {
          const updated = [...prev];
          const lastMessage = updated[updated.length - 1];

          updated[updated.length - 1] = {
            ...lastMessage,
            content: aiResponse,
            thinking: false,
          };

          return updated;
        });
      }

      // Handle an empty response
      if (firstChunk) {
        setMessages((prev) => {
          const updated = [...prev];
          updated[updated.length - 1] = {
            role: "ai",
            content: "I couldn't generate a response. Please try again.",
            thinking: false,
          };
          return updated;
        });
      }

    } catch (error) {
      console.error("Chat error:", error);

      setMessages((prev) => {
        const updated = [...prev];

        updated[updated.length - 1] = {
          role: "ai",
          content:
            "Sorry! I couldn't connect to the AI server. Please make sure your Spring Boot application is running on port 8080 and try again.",
          thinking: false,
        };

        return updated;
      });

    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  // Handle Enter key
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="app">

      {/* Header */}
      <header className="header">
        <div className="brand">
          <div className="logo">AI</div>
          <div>
            <h1>My AI Chatbot</h1>
            <span className="status">
              <span className="status-dot"></span>
              AI Assistant
            </span>
          </div>
        </div>

        <div className="header-badge">
          <span>●</span> Powered by Spring AI
        </div>
      </header>

      {/* Chat messages */}
      <main className="chat-container">

        {messages.length === 0 && (
          <div className="welcome">
            <div className="welcome-icon">✦</div>
            <h2>How can I help you today?</h2>
            <p>
              Ask me anything. I'm here to help you learn,
              explore ideas, and solve problems.
            </p>
            <div className="suggestions">
              <button
                onClick={() => setQuestion("What is Spring Boot?")}
              >
                What is Spring Boot?
              </button>

              <button
                onClick={() => setQuestion("Explain Artificial Intelligence")}
              >
                Explain AI
              </button>

              <button
                onClick={() => setQuestion("Give me a Java programming tip")}
              >
                Java programming tips
              </button>
            </div>
          </div>
        )}

        {messages.map((message, index) => (
          <div
            key={index}
            className={`message-row ${message.role}`}
          >

            {message.role === "ai" && (
              <div className="avatar">✦</div>
            )}

            <div className={`bubble ${message.role}`}>
              {message.thinking ? (
                <div className="thinking">
                  <span></span>
                  <span></span>
                  <span></span>
                  <small>thinking...</small>
                </div>
              ) : (
                <div className="message-text">
                  {message.content}
                </div>
              )}
            </div>

            {message.role === "user" && (
              <div className="user-avatar">You</div>
            )}

          </div>
        ))}

        <div ref={messagesEndRef} />

      </main>

      {/* Input area */}
      <footer className="input-area">
        <div className="input-wrapper">

          <textarea
            ref={inputRef}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask me anything..."
            rows="1"
            disabled={isLoading}
          />

          <button
            className="send-button"
            onClick={sendMessage}
            disabled={isLoading || !question.trim()}
            aria-label="Send message"
          >
            {isLoading ? "..." : "➤"}
          </button>

        </div>

        <p className="footer-text">
          My AI Chatbot · Powered by Spring Boot
        </p>
      </footer>

      {/* All styles in this file */}
      <style>{`

        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        body {
          background: #111111;
          color: #ffffff;
          font-family: Inter, system-ui, Arial, sans-serif;
        }

        .app {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          background: #111111;
        }

        /* Header */

        .header {
          height: 80px;
          padding: 0 7%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #292929;
          background: #171717;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 13px;
        }

        .logo {
          width: 43px;
          height: 43px;
          border-radius: 13px;
          background: #FFDB00;
          color: #111111;
          display: grid;
          place-items: center;
          font-weight: 900;
          font-size: 17px;
        }

        .brand h1 {
          font-size: 19px;
          font-weight: 700;
        }

        .status {
          font-size: 12px;
          color: #999999;
          display: flex;
          align-items: center;
          gap: 6px;
          margin-top: 4px;
        }

        .status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #FFDB00;
        }

        .header-badge {
          font-size: 12px;
          color: #aaaaaa;
          border: 1px solid #333333;
          padding: 9px 13px;
          border-radius: 20px;
        }

        .header-badge span {
          color: #FFDB00;
          margin-right: 5px;
        }

        /* Chat */

        .chat-container {
          width: 100%;
          max-width: 900px;
          margin: 0 auto;
          padding: 35px 25px;
          flex: 1;
          overflow-y: auto;
        }

        .welcome {
          min-height: 55vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
        }

        .welcome-icon {
          width: 75px;
          height: 75px;
          background: #FFDB00;
          color: #111111;
          display: grid;
          place-items: center;
          border-radius: 24px;
          font-size: 40px;
          margin-bottom: 25px;
        }

        .welcome h2 {
          font-size: 28px;
          margin-bottom: 12px;
        }

        .welcome p {
          color: #999999;
          max-width: 420px;
          line-height: 1.7;
          font-size: 14px;
        }

        .suggestions {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 10px;
          margin-top: 30px;
        }

        .suggestions button {
          background: #1e1e1e;
          border: 1px solid #333333;
          color: #cccccc;
          padding: 12px 16px;
          border-radius: 10px;
          cursor: pointer;
          transition: 0.2s;
        }

        .suggestions button:hover {
          border-color: #FFDB00;
          color: #FFDB00;
        }

        .message-row {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 25px;
        }

        .message-row.user {
          justify-content: flex-end;
        }

        .avatar,
        .user-avatar {
          width: 35px;
          height: 35px;
          flex-shrink: 0;
          border-radius: 11px;
          display: grid;
          place-items: center;
          font-size: 13px;
          font-weight: bold;
        }

        .avatar {
          background: #FFDB00;
          color: #111111;
        }

        .user-avatar {
          background: #292929;
          color: #FFDB00;
        }

        .bubble {
          max-width: 75%;
          padding: 15px 18px;
          border-radius: 15px;
          line-height: 1.7;
          font-size: 14px;
          overflow-wrap: anywhere;
        }

        .bubble.user {
          background: #FFDB00;
          color: #111111;
          border-bottom-right-radius: 4px;
        }

        .bubble.ai {
          background: #202020;
          color: #eeeeee;
          border: 1px solid #303030;
          border-bottom-left-radius: 4px;
        }

        .message-text {
          white-space: pre-wrap;
        }

        /* Thinking animation */

        .thinking {
          display: flex;
          align-items: center;
          gap: 5px;
          height: 20px;
        }

        .thinking span {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #FFDB00;
          animation: bounce 1s infinite alternate;
        }

        .thinking span:nth-child(2) {
          animation-delay: 0.2s;
        }

        .thinking span:nth-child(3) {
          animation-delay: 0.4s;
        }

        .thinking small {
          color: #999999;
          margin-left: 8px;
          font-size: 11px;
        }

        @keyframes bounce {
          from {
            transform: translateY(0);
            opacity: 0.4;
          }
          to {
            transform: translateY(-5px);
            opacity: 1;
          }
        }

        /* Input */

        .input-area {
          width: 100%;
          max-width: 850px;
          margin: 0 auto;
          padding: 15px 25px 20px;
        }

        .input-wrapper {
          display: flex;
          align-items: center;
          gap: 12px;
          background: #202020;
          border: 1px solid #383838;
          border-radius: 15px;
          padding: 10px 12px 10px 18px;
          transition: border 0.2s;
        }

        .input-wrapper:focus-within {
          border-color: #FFDB00;
        }

        textarea {
          flex: 1;
          resize: none;
          max-height: 120px;
          background: transparent;
          border: none;
          outline: none;
          color: white;
          font-family: inherit;
          font-size: 14px;
          padding: 10px 0;
        }

        textarea::placeholder {
          color: #777777;
        }

        .send-button {
          width: 43px;
          height: 43px;
          border: none;
          border-radius: 12px;
          background: #FFDB00;
          color: #111111;
          font-size: 20px;
          cursor: pointer;
          transition: 0.2s;
        }

        .send-button:hover:not(:disabled) {
          background: #ffe94d;
          transform: scale(1.05);
        }

        .send-button:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        .footer-text {
          text-align: center;
          font-size: 11px;
          color: #666666;
          margin-top: 13px;
        }

        /* Responsive */

        @media (max-width: 600px) {
          .header {
            padding: 0 18px;
            height: 70px;
          }

          .header-badge {
            display: none;
          }

          .chat-container {
            padding: 25px 15px;
          }

          .welcome h2 {
            font-size: 22px;
          }

          .welcome p {
            font-size: 13px;
          }

          .bubble {
            max-width: 85%;
            font-size: 13px;
          }

          .input-area {
            padding: 12px 15px 15px;
          }
        }

      `}</style>

    </div>
  );
};

export default App;

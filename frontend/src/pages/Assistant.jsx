import { useEffect, useRef, useState } from "react";
import { Send, Bot, UserRound, Sparkles, MessageCircle } from "lucide-react";

import API from "../services/api";
import Loader from "../components/Loader";

const suggestions = [
  "Why is my credit utilisation high?",
  "How can I manage my overdue payments?",
  "Explain my debt-to-income ratio.",
  "What should I prioritise to improve my credit health?",
];

export default function Assistant() {
  const [profiles, setProfiles] = useState([]);
  const [profileId, setProfileId] = useState("");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hello! I'm your credit assistant. I can help explain your credit profile, financial indicators and repayment options. What would you like to understand?",
    },
  ]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const bottomRef = useRef(null);

  useEffect(() => {
    const fetchProfiles = async () => {
      try {
        const response = await API.get("/credit");
        setProfiles(response.data);

        if (response.data.length) {
          setProfileId(String(response.data[0].id));
        }
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load profiles.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfiles();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const sendMessage = async (messageText = input) => {
    const question = messageText.trim();

    if (!question) {
      setError("Please enter a message.");
      return;
    }

    if (!profileId) {
      setError("Please select a credit profile.");
      return;
    }

    if (question.length > 2000) {
      setError("Your message cannot exceed 2000 characters.");
      return;
    }

    if (sending) return;
    setError("");
    setInput("");

    setMessages((previous) => [...previous, { role: "user", text: question }]);

    try {
      setSending(true);

      const response = await API.post(`/credit/${profileId}/assistant`, {
        message: question,
      });

      setMessages((previous) => [
        ...previous,
        { role: "assistant", text: response.data.answer },
      ]);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to get a response. Please try again.",
      );
    } finally {
      setSending(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="page-stack assistant-page">
      <div className="page-intro">
        <div className="eyebrow">POWERED BY GEMINI</div>
        <h1>Your Credit Assistant</h1>
        <p>
          Ask questions about your financial profile and get explanations
          grounded in your submitted information.
        </p>
      </div>

      {!profiles.length ? (
        <div className="empty-state">
          <MessageCircle size={34} />
          <h2>Create a credit profile first</h2>
          <p>
            Your assistant needs a saved profile to provide relevant answers.
          </p>
          <a href="/profile" className="primary-button">
            Create Credit Profile
          </a>
        </div>
      ) : (
        <div className="chat-panel">
          <div className="chat-header">
            <div className="chat-bot-icon">
              <Sparkles size={20} />
            </div>

            <div className="chat-header-text">
              <strong>Credify Assistant</strong>
              <span>
                <i className="online-dot"></i> Ready to help
              </span>
            </div>

            <select
              className="chat-profile-select"
              value={profileId}
              onChange={(e) => {
                setProfileId(e.target.value);
                setMessages([
                  {
                    role: "assistant",
                    text: "Hello! I'm your credit assistant. Ask me anything about your selected credit profile.",
                  },
                ]);
                setError("");
              }}
            >
              {profiles.map((profile) => (
                <option key={profile.id} value={profile.id}>
                  Profile #{profile.id}
                </option>
              ))}
            </select>
          </div>

          <div className="chat-messages">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`chat-message ${message.role === "user" ? "user-message" : "assistant-message"}`}
              >
                <div className="message-avatar">
                  {message.role === "user" ? (
                    <UserRound size={17} />
                  ) : (
                    <Bot size={18} />
                  )}
                </div>

                <div className="message-bubble">
                  <span className="message-author">
                    {message.role === "user" ? "You" : "Credify Assistant"}
                  </span>
                  <p>{message.text}</p>
                </div>
              </div>
            ))}

            {sending && (
              <div className="chat-message assistant-message">
                <div className="message-avatar">
                  <Bot size={18} />
                </div>
                <div className="message-bubble typing-bubble">
                  <span className="typing-dots">
                    <i></i>
                    <i></i>
                    <i></i>
                  </span>
                </div>
              </div>
            )}

            <div ref={bottomRef}></div>
          </div>

          <div className="suggestion-area">
            <span>TRY ASKING</span>
            <div className="suggestion-list">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  className="suggestion-chip"
                  disabled={sending}
                  onClick={() => sendMessage(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>

          {error && <div className="form-error chat-error">{error}</div>}

          <form
            className="chat-input-area"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask something about your credit health..."
              disabled={sending}
            />
            <button
              type="submit"
              className="send-button"
              disabled={sending || !input.trim()}
            >
              <Send size={19} />
            </button>
          </form>

          <p className="chat-disclaimer">
            AI-generated information is educational and does not guarantee
            credit score improvements or loan approval.
          </p>
        </div>
      )}
    </div>
  );
}

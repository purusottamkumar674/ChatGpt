import "./chat.css";
import React, { useContext, useState, useEffect, useRef } from "react";
import { MyContext } from "./MyContext";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";

function Chat() {
  const { newChat, prevChats, reply } = useContext(MyContext);
  const [latestReply, setLatestReply] = useState(null);
  const chatEndRef = useRef(null);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [prevChats, latestReply]);

  // Typewriter effect for GPT reply
  useEffect(() => {
    if (reply === null) {
      setLatestReply(null);
      return;
    }
    if (!prevChats?.length) return;

    const content = reply.split(" ");
    let idx = 0;

    const interval = setInterval(() => {
      setLatestReply(content.slice(0, idx + 1).join(" "));
      idx++;
      if (idx >= content.length) clearInterval(interval);
    }, 35);

    return () => clearInterval(interval);
  }, [prevChats, reply]);

  // 📋 Copy Code Function
  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    alert("✅ Code copied to clipboard!");
  };

  // 💾 Download Code Function
  const downloadCode = (code, language = "txt") => {
    const blob = new Blob([code], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `code-snippet.${language}`;
    link.click();
  };

  // Custom Code Block Renderer
  const renderers = {
    code({ className, children }) {
      const language = className ? className.replace("language-", "") : "txt";
      const codeContent = String(children).trim();

      return (
        <div className="code-block">
          <div className="code-toolbar">
            <button onClick={() => copyCode(codeContent)} className="copy-btn">
              <i className="fa-solid fa-copy"></i> Copy
            </button>
            <button
              onClick={() => downloadCode(codeContent, language)}
              className="download-btn"
            >
              <i className="fa-solid fa-download"></i> Download
            </button>
          </div>
          <pre>
            <code className={className}>{children}</code>
          </pre>
        </div>
      );
    },
  };

  return (
    <div className="chat-container">
      {newChat && (
        <div className="start-message">
          <h1>Start a New Chat</h1>
          <p>Type your question below and get instant answers!</p>
        </div>
      )}

      <div className="chats">
        {prevChats?.slice(0, -1).map((chat, idx) => (
          <div
            className={chat.role === "user" ? "userDiv" : "gptDiv"}
            key={idx}
          >
            {chat.role === "user" ? (
              <p className="userMessage">{chat.content}</p>
            ) : (
              <ReactMarkdown
                rehypePlugins={[rehypeHighlight]}
                components={renderers}
              >
                {chat.content}
              </ReactMarkdown>
            )}
          </div>
        ))}

        {prevChats.length > 0 && (
          <>
            {latestReply === null ? (
              <div className="gptDiv" key="non-typing">
                <ReactMarkdown
                  rehypePlugins={[rehypeHighlight]}
                  components={renderers}
                >
                  {prevChats[prevChats.length - 1].content}
                </ReactMarkdown>
              </div>
            ) : (
              <div className="gptDiv typing" key="typing">
                <ReactMarkdown
                  rehypePlugins={[rehypeHighlight]}
                  components={renderers}
                >
                  {latestReply}
                </ReactMarkdown>
              </div>
            )}
          </>
        )}
        <div ref={chatEndRef}></div>
      </div>
    </div>
  );
}

export default Chat;

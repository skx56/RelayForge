import LoadingAnimation from "./LoadingAnimation";
import { selectChat } from "../redux/store";
import React, { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import MessageBubble from "./MessageBubble";
export default function MessageList({ suggest }) {
  const { messages, busy } = useSelector(selectChat);
  const end = useRef();
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [messages, busy]);
  if (!messages.length && !busy)
    return (
      <div className="welcome">
        <h1>RelayForge</h1>
        <h2>How can I help you?</h2>
        <p>
          Ask me anything — code, ideas,
          <br /> explanations, or just a quick question.
        </p>
        <div className="row">
          {["Write a Netflix clone", "Explain Redis", "Build a dashboard"].map(
            (q) => (
              <button key={q} onClick={() => suggest(q)}>
                {q}
              </button>
            ),
          )}
        </div>
      </div>
    );
  return (
    <div className="list">
      {messages.map((m, i) => (
        <MessageBubble key={m._id || i} m={m} />
      ))}
      {busy && <LoadingAnimation />}
      <div ref={end} />
    </div>
  );
}

import { Code2, Layers, ChartColumn } from "lucide-react";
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
        <img className="symbol" src="/syntra.svg" alt="Syntra AI" />
        <h1>How can I help you today?</h1>
        <p>Choose an agent or let Syntra AI pick one for you.</p>
        <div className="suggestions">
          {[
            [
              Code2,
              "Build a dashboard",
              "Build a responsive analytics dashboard with sample data.",
            ],
            [
              Layers,
              "Explain Redis",
              "Explain Redis with examples of caching and rate limiting.",
            ],
            [
              ChartColumn,
              "Plan a presentation",
              "Outline a five-slide presentation on how AI agents work.",
            ],
          ].map(([Icon, label, prompt]) => (
            <button key={label} onClick={() => suggest(prompt)}>
              <Icon />
              {label}
            </button>
          ))}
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

import { selectChat } from "../redux/store";
import { ThemeSwitch } from "./Theme";
import React from "react";
import { MessageSquare } from "lucide-react";
import { useSelector } from "react-redux";
export default function Nav() {
  const { selected, messages } = useSelector(selectChat);
  return (
    <header>
      <MessageSquare color="var(--accent)" />
      <span style={{ flex: 1 }}>{selected?.title || "New chat"}</span>
      {messages.length > 0 && (
        <small>
          {messages.length} {messages.length === 1 ? "message" : "messages"}
        </small>
      )}
      <ThemeSwitch />
    </header>
  );
}

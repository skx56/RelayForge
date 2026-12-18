import { selectChat } from "../redux/store";
import React from "react";
import { MessageSquare } from "lucide-react";
import { useSelector } from "react-redux";
export default function Nav() {
  const { selected, messages } = useSelector(selectChat);
  return (
    <header>
      <MessageSquare color="#966bff" />
      <span>{selected?.title}</span>
      <small>{messages.length} Messages</small>
    </header>
  );
}

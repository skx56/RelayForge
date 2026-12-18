import { selectChat } from "../redux/store";
import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { update } from "../redux/store";
import api from "../utils/axios";
import ChatInput from "./ChatInput";
import Nav from "./Nav";
import MessageList from "./MessageList";
export default function ChatArea() {
  const { selected, busy, error } = useSelector(selectChat);
  const [prompt, setPrompt] = useState("");
  const dispatch = useDispatch();
  useEffect(() => {
    if (!selected || busy) return;
    const controller = new AbortController();
    api
      .get("/chat/get-messages/" + selected._id, { signal: controller.signal })
      .then(({ data }) => dispatch(update({ messages: data })))
      .catch(() => {
        if (!controller.signal.aborted)
          dispatch(update({ error: "Could not load messages" }));
      });
    return () => controller.abort();
  }, [selected?._id, busy]);
  return (
    <main>
      <Nav />
      <MessageList suggest={setPrompt} />
      {error && <p role="alert">{error}</p>}
      <ChatInput prompt={prompt} setPrompt={setPrompt} />
    </main>
  );
}

import { selectChat } from "../redux/store";
import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  MessageSquare,
  Zap,
  Code2,
  FileText,
  Presentation,
  Image,
  Globe,
  Paperclip,
  Send,
  Mic,
  X,
} from "lucide-react";
import { update, append } from "../redux/store";
import { getCurrentUser, loadChats } from "../features/getCurrentUser";
import sendMessage from "../features/sendMessage";
import createConversation from "../features/createConversation";

const agents = {
  Auto: Zap,
  Chat: MessageSquare,
  Coding: Code2,
  PDF: FileText,
  PPT: Presentation,
  Image,
  Search: Globe,
};
export default function ChatInput({ prompt, setPrompt }) {
  const { selected, agent, busy } = useSelector(selectChat);
  const [file, setFile] = useState(null);
  const dispatch = useDispatch();
  function dictate() {
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Speech)
      return dispatch(
        update({ error: "Voice input is unavailable in this browser." }),
      );
    const mic = new Speech();
    mic.onresult = (e) =>
      setPrompt((p) => p + " " + e.results[0][0].transcript);
    mic.onerror = () =>
      dispatch(
        update({ error: "Could not hear you. Check microphone permissions." }),
      );
    mic.start();
  }
  async function send(e) {
    e.preventDefault();
    if (busy || !prompt.trim()) return;
    dispatch(update({ busy: true, error: "" }));
    dispatch(append({ role: "user", content: prompt, attachment: file?.name }));
    try {
      const chat = selected || (await createConversation());
      dispatch(update({ selected: chat }));
      const data = await sendMessage({
        conversationId: chat._id,
        prompt,
        agent,
        file,
      });
      dispatch(append(data.message));
      dispatch(
        update({
          selected: data.conversation,
          ...(data.message.files
            ? { artifact: data.message.files, collapsed: true }
            : {}),
        }),
      );
      setPrompt("");
      setFile(null);
    } catch (e) {
      dispatch(update({ error: e.response?.data?.message || e.message }));
    } finally {
      dispatch(update({ busy: false }));
      await Promise.allSettled([
        dispatch(loadChats()),
        dispatch(getCurrentUser()),
      ]);
    }
  }
  return (
    <>
      <form onSubmit={send}>
        <div className="row">
          {Object.entries(agents).map(([name, Icon]) => (
            <button
              key={name}
              type="button"
              className={agent === name.toLowerCase() ? "primary" : ""}
              onClick={() => dispatch(update({ agent: name.toLowerCase() }))}
            >
              <Icon />
              {name === "Image" ? "Vision" : name}
            </button>
          ))}
        </div>
        <textarea
          disabled={busy}
          value={prompt}
          maxLength={12000}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={
            agent === "image" ? "Describe the image…" : "Ask CortexAI…"
          }
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing)
              send(e);
          }}
        />
        <footer>
          <label title="Attach file">
            <Paperclip />
            <input
              hidden
              type="file"
              accept="image/png,image/jpeg,application/pdf"
              onChange={(e) => {
                setFile(e.target.files[0]);
                e.target.value = "";
              }}
            />
          </label>
          {file && (
            <button type="button" onClick={() => setFile(null)}>
              {file.name}
              <X />
            </button>
          )}
          <button type="button" aria-label="Dictate" onClick={dictate}>
            <Mic />
          </button>
          <button
            className="primary"
            disabled={busy || !prompt.trim()}
            aria-label="Send"
          >
            <Send />
          </button>
        </footer>
      </form>
      <em>CortexAI can make mistakes. Verify important info.</em>
    </>
  );
}

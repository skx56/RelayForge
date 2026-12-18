import { selectChat } from "../redux/store";
import React, { useState, useRef, useEffect } from "react";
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
  MicOff,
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
  const recognitionRef = useRef(null);
  const [listening, setListening] = useState(false);
  function stopMic() {
    const mic = recognitionRef.current;
    recognitionRef.current = null;
    mic?.abort();
    setListening(false);
  }
  useEffect(
    () => () => {
      recognitionRef.current?.abort();
      recognitionRef.current = null;
    },
    [],
  );
  function dictate() {
    if (recognitionRef.current) return stopMic();
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Speech)
      return dispatch(
        update({ error: "Voice input is unavailable in this browser." }),
      );
    const mic = new Speech();
    const initial = prompt.trim();
    recognitionRef.current = mic;
    mic.lang = "en-US";
    mic.continuous = true;
    mic.interimResults = true;
    mic.onresult = (event) => {
      if (recognitionRef.current !== mic) return;
      const transcript = Array.from(
        event.results,
        (result) => result[0].transcript,
      ).join(" ");
      setPrompt(
        [initial, transcript].filter(Boolean).join(" ").slice(0, 12000),
      );
    };
    mic.onerror = (event) => {
      if (event.error !== "aborted")
        dispatch(
          update({
            error: "Could not hear you. Check microphone permissions.",
          }),
        );
    };
    mic.onend = () => {
      if (recognitionRef.current === mic) {
        recognitionRef.current = null;
        setListening(false);
      }
    };
    try {
      mic.start();
      setListening(true);
    } catch {
      stopMic();
      dispatch(update({ error: "Unable to start voice input." }));
    }
  }
  async function send(e) {
    e.preventDefault();
    if (busy || !prompt.trim()) return;
    stopMic();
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
          onChange={(e) => {
            if (listening) stopMic();
            setPrompt(e.target.value);
          }}
          placeholder={
            agent === "image" ? "Describe the image…" : "Ask RelayForge…"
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
          <button
            type="button"
            disabled={busy}
            aria-pressed={listening}
            aria-label={listening ? "Stop dictation" : "Dictate"}
            onClick={dictate}
          >
            {listening ? <MicOff color="#fb7185" /> : <Mic />}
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
      <em>RelayForge can make mistakes. Verify important info.</em>
    </>
  );
}

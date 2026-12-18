import React, { useState } from "react";
import { X, Code2, Eye } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { update } from "../redux/store";
import CodeBlock from "./CodeBlock";
export default function ArtifactPanel({ files }) {
  const title = useSelector((s) => s.conversation.selected?.title);
  const dispatch = useDispatch(),
    [preview, setPreview] = useState(false),
    [tab, setTab] = useState("index.html");
  const html = files["index.html"]
    .replace(/<link[^>]+style\.css[^>]*>/gi, "")
    .replace(/<script[^>]+script\.js[^>]*>\s*<\/script>/gi, "");
  const srcDoc =
    "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:\"><style>" +
    files["style.css"] +
    "</style>" +
    html +
    "<script>" +
    files["script.js"] +
    "</script>";
  return (
    <section className="artifact">
      <header>
        <button
          aria-label="Close panel"
          onClick={() => dispatch(update({ artifact: null }))}
        >
          <X />
        </button>
        <span style={{ flex: 1 }} title={title}>
          {title || "Artifact"}
        </span>
        <button
          className={!preview ? "primary" : ""}
          onClick={() => setPreview(false)}
        >
          <Code2 />
          Code
        </button>
        <button
          className={preview ? "primary" : ""}
          onClick={() => setPreview(true)}
        >
          <Eye />
          Preview
        </button>
      </header>
      {preview ? (
        <iframe
          sandbox="allow-scripts"
          referrerPolicy="no-referrer"
          title="Preview"
          srcDoc={srcDoc}
        />
      ) : (
        <>
          <div className="row">
            {Object.keys(files).map((name) => (
              <button
                key={name}
                className={name === tab ? "selected" : ""}
                onClick={() => setTab(name)}
              >
                {name}
              </button>
            ))}
          </div>
          <CodeBlock language={tab.split(".")[1]}>{files[tab]}</CodeBlock>
        </>
      )}
    </section>
  );
}

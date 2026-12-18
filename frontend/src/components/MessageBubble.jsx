import React from "react";
import Markdown from "react-markdown";
import gfm from "remark-gfm";
import { useDispatch } from "react-redux";
import { update } from "../redux/store";
import CodeBlock from "./CodeBlock";
const components = {
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ),
  pre: ({ children }) => (
    <CodeBlock
      language={children.props.className?.replace("language-", "") || "text"}
    >
      {String(children.props.children)}
    </CodeBlock>
  ),
};
export default function MessageBubble({ m }) {
  const dispatch = useDispatch(),
    [lightbox, setLightbox] = React.useState(null);
  return (
    <>
      <article className={m.role}>
        {m.attachment && <em>{m.attachment}</em>}
        {m.role === "user" ? (
          m.content
        ) : (
          <Markdown remarkPlugins={[gfm]} components={components}>
            {m.content}
          </Markdown>
        )}
        <div className="row">
          {m.images?.map((url) => (
            <button key={url} onClick={() => setLightbox(url)}>
              <img loading="lazy" referrerPolicy="no-referrer" src={url} />
            </button>
          ))}
        </div>
        {m.files && (
          <button
            className="primary"
            onClick={() =>
              dispatch(update({ artifact: m.files, collapsed: true }))
            }
          >
            Open code & preview
          </button>
        )}
      </article>
      {lightbox && (
        <div className="overlay lightbox" onClick={() => setLightbox(null)}>
          <img src={lightbox} alt="Expanded result" />
          <button onClick={() => setLightbox(null)}>Close</button>
        </div>
      )}
    </>
  );
}

import React, { useState } from "react";
import { PrismLight as SyntaxHighlighter } from "react-syntax-highlighter";
import js from "react-syntax-highlighter/dist/esm/languages/prism/javascript";
import css from "react-syntax-highlighter/dist/esm/languages/prism/css";
import markup from "react-syntax-highlighter/dist/esm/languages/prism/markup";
import python from "react-syntax-highlighter/dist/esm/languages/prism/python";
import { useTheme } from "./Theme";
import lightTheme from "react-syntax-highlighter/dist/esm/styles/prism/one-light";
import darkTheme from "react-syntax-highlighter/dist/esm/styles/prism/one-dark";
import { Copy, Check } from "lucide-react";
for (const [name, syntax] of Object.entries({
  javascript: js,
  js,
  css,
  html: markup,
  python,
}))
  SyntaxHighlighter.registerLanguage(name, syntax);
export default function CodeBlock({ language, children }) {
  const { light } = useTheme();
  const [copied, set] = useState(false);
  return (
    <section className="code">
      <header>
        {language}
        <button
          onClick={async () => {
            await navigator.clipboard.writeText(children);
            set(true);
            setTimeout(() => set(false), 1500);
          }}
        >
          {copied ? <Check /> : <Copy />}
          {copied ? "Copied" : "Copy"}
        </button>
      </header>
      <SyntaxHighlighter
        style={light ? lightTheme : darkTheme}
        showLineNumbers
        language={language}
        customStyle={{ margin: 0, background: "var(--surface)", fontSize: 13 }}
      >
        {children}
      </SyntaxHighlighter>
    </section>
  );
}

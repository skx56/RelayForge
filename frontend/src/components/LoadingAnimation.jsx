import React, { useState, useEffect } from "react";
const labels = ["Thinking", "Analyzing", "Reasoning", "Generating"];
export default function LoadingAnimation() {
  const [index, set] = useState(0);
  useEffect(() => {
    const id = setInterval(() => set((i) => (i + 1) % labels.length), 1800);
    return () => clearInterval(id);
  }, []);
  return (
    <div role="status" className="row">
      <span className="size-2 rounded-full bg-indigo-400 animate-pulse" />
      {labels[index]}…
    </div>
  );
}

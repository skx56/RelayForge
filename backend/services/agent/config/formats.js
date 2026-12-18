const text = { type: "string" };
const array = (items) => ({ type: "array", minItems: 1, items });
function record(properties) {
  return {
    type: "object",
    properties,
    required: Object.keys(properties),
    additionalProperties: false,
  };
}
export const pdfFormat = record({
  title: text,
  sections: array(record({ heading: text, body: text })),
});
export const pptFormat = record({
  title: text,
  slides: array(record({ heading: text, bullets: array(text) })),
});
export const webFormat = record({
  "index.html": text,
  "style.css": text,
  "script.js": text,
});

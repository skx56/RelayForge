import pptxgen from "pptxgenjs";
export async function generatePpt({ title, slides }) {
  const ppt = new pptxgen();
  ppt.layout = "LAYOUT_WIDE";
  ppt.title = title;
  const cover = ppt.addSlide();
  cover.background = { color: "17152C" };
  cover.addText(title, {
    x: 1,
    y: 2,
    w: 11,
    h: 3,
    fontSize: 44,
    color: "FFFFFF",
    bold: true,
    fit: "shrink",
  });
  for (const [index, { heading, bullets }] of slides.entries()) {
    const slide = ppt.addSlide();
    slide.addText(String(index + 1).padStart(2, "0"), {
      x: 0.8,
      y: 0.5,
      w: 1,
      h: 0.5,
      color: "7255DF",
      bold: true,
    });
    slide.addText(heading, {
      x: 0.8,
      y: 1.1,
      w: 11.8,
      h: 1.1,
      fontSize: 32,
      bold: true,
      color: "181833",
      fit: "shrink",
    });
    slide.addText(bullets.join("\n"), {
      x: 0.9,
      y: 2.4,
      w: 11.5,
      h: 4.3,
      bullet: true,
      paraSpaceAfter: 18,
      fontSize: 22,
      fit: "shrink",
      color: "30334B",
      valign: "top",
    });
  }
  return ppt.write({ outputType: "nodebuffer" });
}

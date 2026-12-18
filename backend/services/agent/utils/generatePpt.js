import pptxgen from "pptxgenjs";
export async function generatePpt({ title, slides }) {
  const ppt = new pptxgen();
  ppt.layout = "LAYOUT_WIDE";
  ppt.title = title;
  const cover = ppt.addSlide();
  cover.background = { color: "17152C" };
  const accent = (slide) =>
    slide.addShape(ppt.ShapeType.rect, {
      x: 0,
      y: 0,
      w: 13.33,
      h: 0.18,
      fill: { color: "60A5FA" },
      line: { color: "60A5FA" },
    });
  accent(cover);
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

  function footer(slide, page, color = "64748B") {
    slide.addText("RelayForge", {
      x: 0.6,
      y: 6.9,
      w: 3,
      h: 0.25,
      fontSize: 12,
      bold: true,
      color,
    });
    slide.addText(String(page).padStart(2, "0"), {
      x: 11.8,
      y: 6.9,
      w: 0.8,
      h: 0.25,
      fontSize: 12,
      color,
      align: "right",
    });
  }
  footer(cover, 1, "BFDBFE");
  let page = 1;
  for (const { heading, bullets } of slides) {
    for (let start = 0; start < bullets.length; start += 7) {
      const slide = ppt.addSlide();
      accent(slide);
      slide.addText(heading, {
        x: 0.7,
        y: 0.29,
        w: 12,
        h: 0.8,
        fontSize: 30,
        bold: true,
        color: "181833",
        fit: "shrink",
      });
      bullets.slice(start, start + 7).forEach((point, index) => {
        const y = 1.2 + index * 0.75;
        slide.addShape(ppt.ShapeType.roundRect, {
          x: 0.7,
          y,
          w: 12,
          h: 0.58,
          fill: { color: index % 2 ? "F8FAFC" : "EFF6FF" },
          line: { color: "E2E8F0" },
        });
        slide.addText("•  " + point, {
          x: 0.86,
          y,
          w: 11.65,
          h: 0.58,
          fontSize: 18,
          fit: "shrink",
          color: "30334B",
        });
      });
      footer(slide, ++page);
    }
  }
  const end = ppt.addSlide();
  end.background = { color: "17152C" };
  accent(end);
  end.addText("Thank you", {
    x: 1,
    y: 2.75,
    w: 11.33,
    h: 1.5,
    align: "center",
    fontSize: 46,
    color: "FFFFFF",
    bold: true,
  });
  footer(end, page + 1, "BFDBFE");
  return ppt.write({ outputType: "nodebuffer" });
}

export function fitTextToWidth(text, maxWidth, preferredFontSize) {
  text.style.fontSize = preferredFontSize;
  if (maxWidth <= 0 || text.width <= maxWidth) {
    return;
  }

  text.style.fontSize = preferredFontSize * (maxWidth / text.width);
}

export function fitInlineTextToWidth(runs, maxWidth, gap = 0) {
  const visibleRuns = runs.filter((run) => String(run.text.text).length > 0);
  let totalTextWidth = visibleRuns.reduce((width, run) => {
    run.text.style.fontSize = run.fontSize;
    return width + run.text.width;
  }, 0);
  const totalGap = gap * Math.max(visibleRuns.length - 1, 0);
  const availableTextWidth = Math.max(0, maxWidth - totalGap);
  const scale = totalTextWidth > availableTextWidth && totalTextWidth > 0
    ? availableTextWidth / totalTextWidth
    : 1;

  visibleRuns.forEach((run) => {
    run.text.style.fontSize = run.fontSize * scale;
  });
  const totalWidth = visibleRuns.reduce((width, run) => width + run.text.width, 0) + totalGap;

  let x = -totalWidth / 2;
  visibleRuns.forEach((run, index) => {
    const width = run.text.width;
    run.text.position.set(x + width / 2, 0);
    x += width + (index < visibleRuns.length - 1 ? gap : 0);
  });
}

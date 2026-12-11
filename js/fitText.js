export function fitTextToWidth(text, maxWidth, preferredFontSize) {
  text.style.fontSize = preferredFontSize;
  if (maxWidth <= 0 || text.width <= maxWidth) {
    return;
  }

  text.style.fontSize = preferredFontSize * (maxWidth / text.width);
}

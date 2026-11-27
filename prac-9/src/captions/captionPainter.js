import { frame, film, fonts, captionBox } from "../data/film.js";

const captionBottom = frame.height - frame.margin;

const center = { x: frame.width / 2, y: frame.height / 2 };
const white = "#ffffff";

export function withAlpha(context, alpha, draw) {
  context.globalAlpha = alpha;
  draw();
  context.globalAlpha = 1;
}

export function drawVignette(context, strength) {
  const gradient = context.createRadialGradient(center.x, center.y, 420, center.x, center.y, 1150);
  gradient.addColorStop(0, "rgba(0,0,0,0)");
  gradient.addColorStop(1, `rgba(0,0,0,${strength})`);
  fillRect(context, gradient, 0, 0, frame.width, frame.height);
}

export function drawCloseup(context, circle, title, organSpot) {
  strokeCircle(context, circle, 5);
  drawDashedLine(context, organSpot, pointOnCircle(circle, organSpot));
  withAlpha(context, Math.min(circle.openness, 1), () => drawText(context, title, circle.x, circle.titleY, fonts.organ, white, "center"));
}

export function drawCaption(context, caption) {
  const lines = wrapLines(context, caption);
  const width = Math.max(...lines.map(line => textWidth(context, line, fonts.caption))) + 70;
  const top = captionBottom - lines.length * captionBox.lineHeight - captionBox.padding;
  fillRect(context, "rgba(10,4,8,0.7)", center.x - width / 2, top, width, captionBottom - top);
  lines.forEach((line, i) => drawText(context, line, center.x, top + captionBox.padding / 2 + (i + 0.78) * captionBox.lineHeight, fonts.caption, "#fbeaf0", "center"));
}

export function drawCornerTitle(context) {
  drawText(context, `${film.title} - ${film.author}`, frame.margin, frame.margin + 20, fonts.corner, white);
}

export function drawTitleCard(context, background) {
  fillRect(context, background, 0, 0, frame.width, frame.height);
  drawText(context, film.title, center.x, 470, fonts.title, white, "center");
  drawText(context, film.author, center.x, 550, fonts.author, white, "center");
}

function textWidth(context, text, font) {
  context.font = font;
  return context.measureText(text).width;
}

function wrapLines(context, text) {
  const target = balancedLineWidth(textWidth(context, text, fonts.caption));
  return text.split(" ").reduce((lines, word) => appendWord(context, lines, word, target), [""]);
}

const balancedLineWidth = width => width / Math.ceil(width / captionBox.maxWidth);

function appendWord(context, lines, word, target) {
  const current = lines[lines.length - 1];
  const full = textWidth(context, current, fonts.caption) >= target;
  return full ? [...lines, word] : [...lines.slice(0, -1), `${current} ${word}`.trim()];
}

function drawDashedLine(context, from, to) {
  Object.assign(context, { strokeStyle: white, lineWidth: 2 });
  context.setLineDash([10, 8]);
  context.beginPath();
  context.moveTo(from.x, from.y);
  context.lineTo(to.x, to.y);
  context.stroke();
  context.setLineDash([]);
}

function strokeCircle(context, circle, lineWidth) {
  Object.assign(context, { strokeStyle: white, lineWidth });
  context.beginPath();
  context.arc(circle.x, circle.y, circle.radius, 0, Math.PI * 2);
  context.stroke();
}

function pointOnCircle(circle, towards) {
  const angle = Math.atan2(towards.y - circle.y, towards.x - circle.x);
  return { x: circle.x + Math.cos(angle) * circle.radius, y: circle.y + Math.sin(angle) * circle.radius };
}

function fillRect(context, style, x, y, width, height) {
  context.fillStyle = style;
  context.fillRect(x, y, width, height);
}

function drawText(context, text, x, y, font, color, align = "left") {
  Object.assign(context, { font, fillStyle: color, textAlign: align });
  context.fillText(text, x, y);
}

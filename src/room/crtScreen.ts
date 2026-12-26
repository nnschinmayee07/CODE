import * as THREE from 'three';

export const CRT_WIDTH = 512;
export const CRT_HEIGHT = 360;

// 'off'  — CPU has no power; the tube is dark.
// 'post' — CPU is on; the BIOS self-test types out, then asks to open the terminal.
// 'link' — the terminal is clicked; CODECLUB-OS starts to open.
export type CrtMode = 'off' | 'post' | 'link';

export interface CrtScreen {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
}

const POST_LINES = [
  '> POST: POWER ON SELF TEST',
  'CPU: QUAD-CORE @ 4.2GHZ ....... OK',
  'MEMORY: 65536 KB .............. OK',
  'VIDEO: CRT-01 PHOSPHOR ........ OK',
  'DISK: NODE CC-LAB-01 .......... OK',
  'TERMINAL LINK ................. READY',
];
const POST_LINE_START = 0.2;
const POST_LINE_STEP = 0.24;
const POST_LINE_TYPE = 0.2;
const POST_DONE_AT =
  POST_LINE_START + (POST_LINES.length - 1) * POST_LINE_STEP + POST_LINE_TYPE + 0.25;

// Create the live animated CRT monitor screen canvas + texture.
export function createCrtScreen(): CrtScreen {
  const canvas = document.createElement('canvas');
  canvas.width = CRT_WIDTH;
  canvas.height = CRT_HEIGHT;
  const ctx = canvas.getContext('2d')!;
  drawCrtScreen(ctx, 0, 'off');
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  return { canvas, ctx, texture };
}

export function drawCrtScreen(
  ctx: CanvasRenderingContext2D,
  t: number,
  mode: CrtMode = 'off',
  sincePower = 0,
  flash = 0
): void {
  const w = CRT_WIDTH;
  const h = CRT_HEIGHT;
  const cx = w / 2;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, w, h);

  if (mode === 'off') {
    drawOff(ctx, w, h, cx);
  } else if (mode === 'post') {
    drawPost(ctx, w, h, cx, t, sincePower);
  } else {
    drawLink(ctx, w, h, cx, t);
  }

  // Soft glass glare in the top-left corner
  const glare = ctx.createLinearGradient(22, 22, 220, 170);
  glare.addColorStop(0, `rgba(255,255,255,${mode === 'off' ? 0.035 : 0.06})`);
  glare.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glare;
  ctx.fillRect(22, 22, w - 44, h - 44);

  // Scanlines
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  for (let y = 0; y < h; y += 3) {
    ctx.fillRect(0, y, w, 1);
  }

  // White flash while the terminal opens.
  if (flash > 0) {
    ctx.fillStyle = `rgba(255,255,255,${Math.min(0.55, flash * 0.55)})`;
    ctx.fillRect(0, 0, w, h);
  }
}

function drawOff(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cx: number
): void {
  // Dim haze on the dark tube.
  const haze = ctx.createRadialGradient(cx, 170, 10, cx, 170, 280);
  haze.addColorStop(0, 'rgba(255,255,255,0.045)');
  haze.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(22, 22, w - 44, h - 44);

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.24)';
  ctx.font = 'bold 15px "JetBrains Mono", monospace';
  ctx.fillText('MONITOR STANDBY', cx, 176);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.font = '12px "JetBrains Mono", monospace';
  ctx.fillText('NO SIGNAL // POWER ON THE CPU', cx, 198);
  ctx.textAlign = 'left';
}

function drawPost(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cx: number,
  t: number,
  sincePower: number
): void {
  const flicker = 0.94 + 0.06 * Math.sin(t * 31) * Math.sin(t * 7.3);
  const wash = ctx.createRadialGradient(cx, 158, 10, cx, 158, 300);
  wash.addColorStop(0, `rgba(102,255,0,${0.13 * flicker})`);
  wash.addColorStop(0.6, 'rgba(102,255,0,0.03)');
  wash.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(102,255,0,0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(22, 22, w - 44, h - 44);

  // Header row
  ctx.textAlign = 'left';
  ctx.fillStyle = '#66FF00';
  ctx.font = 'bold 15px "JetBrains Mono", monospace';
  ctx.fillText('CODECLUB-OS BIOS v2.6', 38, 56);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.font = '13px "JetBrains Mono", monospace';
  ctx.fillText('MLRIT // LAB-01', w - 38, 56);
  ctx.strokeStyle = 'rgba(102,255,0,0.32)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(38, 70);
  ctx.lineTo(w - 38, 70);
  ctx.stroke();

  // BIOS self-test lines reveal one after another.
  ctx.textAlign = 'left';
  ctx.font = '14px "JetBrains Mono", monospace';
  POST_LINES.forEach((line, i) => {
    const start = POST_LINE_START + i * POST_LINE_STEP;
    const progress = Math.max(0, Math.min(1, (sincePower - start) / POST_LINE_TYPE));
    if (progress <= 0) return;
    const count = Math.ceil(line.length * progress);
    ctx.fillStyle = i === 0 ? 'rgba(255,255,255,0.86)' : '#66FF00';
    ctx.fillText(line.slice(0, count), 40, 104 + i * 25);
  });

  ctx.textAlign = 'center';
  if (sincePower >= POST_DONE_AT) {
    const caret = 0.18 + 0.82 * Math.pow(0.5 + 0.5 * Math.sin(t * 5.2), 1.5);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 25px "JetBrains Mono", monospace';
    ctx.fillText('CPU ONLINE', cx, 270);

    const prompt = 'CLICK THE TERMINAL TO OPEN';
    ctx.fillStyle = '#66FF00';
    ctx.font = 'bold 15px "JetBrains Mono", monospace';
    ctx.fillText(prompt, cx - 6, 302);
    const width = ctx.measureText(prompt).width;
    ctx.globalAlpha = caret;
    ctx.fillRect(cx - 6 + width / 2 + 8, 288, 9, 15);
    ctx.globalAlpha = 1;

    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.font = '12px "JetBrains Mono", monospace';
    ctx.fillText('SYSTEM: ONLINE  //  NODE: CC-LAB-01', cx, 326);
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.font = '12px "JetBrains Mono", monospace';
    ctx.fillText('SYSTEM: BOOTING ...', cx, 326);
  }
  ctx.textAlign = 'left';
}

function drawLink(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cx: number,
  t: number
): void {
  // Subtle phosphor wash with a soft flicker.
  const flicker = 0.94 + 0.06 * Math.sin(t * 31) * Math.sin(t * 7.3);
  const wash = ctx.createRadialGradient(cx, 158, 10, cx, 158, 300);
  wash.addColorStop(0, `rgba(102,255,0,${0.19 * flicker})`);
  wash.addColorStop(0.6, 'rgba(102,255,0,0.03)');
  wash.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, w, h);

  // Hairline frame
  ctx.strokeStyle = '#66FF00';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(22, 22, w - 44, h - 44);

  // Header row
  ctx.textAlign = 'left';
  ctx.fillStyle = '#66FF00';
  ctx.font = 'bold 15px "JetBrains Mono", monospace';
  ctx.fillText('CODECLUB-OS v2.6', 38, 58);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.font = '13px "JetBrains Mono", monospace';
  ctx.fillText('MLRIT // LAB-01', w - 38, 58);
  ctx.strokeStyle = 'rgba(102,255,0,0.32)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(38, 72);
  ctx.lineTo(w - 38, 72);
  ctx.stroke();

  // Tiny live status indicator
  ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2.6);
  ctx.fillStyle = '#66FF00';
  ctx.fillRect(38, 80, 6, 6);
  ctx.globalAlpha = 1;

  // Spinning wireframe diamond in upper center (nod to Elite 1984 BBC Micro)
  const cy = 160;
  const rx = Math.cos(t * 1.15) * 46;
  const rx2 = Math.sin(t * 1.15) * 46;
  const ry = 39;

  ctx.save();
  ctx.shadowColor = 'rgba(102,255,0,0.75)';
  ctx.shadowBlur = 18;
  ctx.strokeStyle = '#66FF00';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy - ry);
  ctx.lineTo(cx + rx, cy);
  ctx.lineTo(cx, cy + ry);
  ctx.lineTo(cx - rx, cy);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx, cy - ry);
  ctx.lineTo(cx + rx2, cy);
  ctx.lineTo(cx, cy + ry);
  ctx.lineTo(cx - rx2, cy);
  ctx.closePath();
  ctx.stroke();

  // Equator line and slow orbiting mote
  ctx.strokeStyle = 'rgba(102,255,0,0.42)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - 56, cy);
  ctx.lineTo(cx + 56, cy);
  ctx.stroke();
  ctx.fillStyle = '#66FF00';
  ctx.beginPath();
  ctx.arc(cx + Math.cos(t * 1.5) * 64, cy + Math.sin(t * 1.5) * 11, 2.3, 0, Math.PI * 2);
  ctx.fill();

  // Center title
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 28px "JetBrains Mono", monospace';
  ctx.fillText('CODE CLUB MLRIT', cx, 238);

  // Smooth breathing caret
  const caret = 0.18 + 0.82 * Math.pow(0.5 + 0.5 * Math.sin(t * 5.2), 1.5);

  ctx.fillStyle = 'rgba(255,255,255,0.86)';
  ctx.font = 'bold 14px "JetBrains Mono", monospace';
  ctx.fillText('TERMINAL LINKED // WELCOME', cx, 270);

  const prompt = 'OPENING CODECLUB-OS...';
  ctx.fillStyle = '#66FF00';
  ctx.font = 'bold 16px "JetBrains Mono", monospace';
  ctx.fillText(prompt, cx - 6, 298);
  const width = ctx.measureText(prompt).width;
  ctx.globalAlpha = caret;
  ctx.fillRect(cx - 6 + width / 2 + 8, 284, 9, 16);
  ctx.globalAlpha = 1;

  // Footer
  ctx.fillStyle = 'rgba(255,255,255,0.42)';
  ctx.font = '12px "JetBrains Mono", monospace';
  ctx.fillText('SYSTEM: ONLINE  //  NODE: CC-LAB-01', cx, 328);
  ctx.textAlign = 'left';
}

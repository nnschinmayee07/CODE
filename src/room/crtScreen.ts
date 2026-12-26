import * as THREE from 'three';

export const CRT_WIDTH = 512;
export const CRT_HEIGHT = 360;
export interface CrtScreen {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
}

// Create the live animated CRT monitor screen canvas + texture.
export function createCrtScreen(): CrtScreen {
  const canvas = document.createElement('canvas');
  canvas.width = CRT_WIDTH;
  canvas.height = CRT_HEIGHT;
  const ctx = canvas.getContext('2d')!;
  drawCrtScreen(ctx, 0, false);
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  return { canvas, ctx, texture };
}

export function drawCrtScreen(
  ctx: CanvasRenderingContext2D,
  t: number,
  highlighted: boolean
): void {
  const w = CRT_WIDTH;
  const h = CRT_HEIGHT;
  const cx = w / 2;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, w, h);

  // Subtle phosphor wash with a soft flicker.
  const flicker = 0.94 + 0.06 * Math.sin(t * 31) * Math.sin(t * 7.3);
  const wash = ctx.createRadialGradient(cx, 158, 10, cx, 158, 300);
  wash.addColorStop(0, `rgba(102,255,0,${(highlighted ? 0.19 : 0.1) * flicker})`);
  wash.addColorStop(0.6, 'rgba(102,255,0,0.03)');
  wash.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, w, h);

  // Hairline frame
  ctx.strokeStyle = highlighted ? '#66FF00' : 'rgba(102,255,0,0.4)';
  ctx.lineWidth = highlighted ? 2.5 : 1.5;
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
  ctx.shadowBlur = highlighted ? 18 : 9;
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

  if (highlighted) {
    // Visitor is at the workstation: show the found prompt.
    ctx.fillStyle = 'rgba(255,255,255,0.86)';
    ctx.font = 'bold 15px "JetBrains Mono", monospace';
    ctx.fillText('YOU FOUND YOUR TERMINAL', cx, 270);

    ctx.fillStyle = '#66FF00';
    ctx.font = 'bold 16px "JetBrains Mono", monospace';
    ctx.fillText('PRESS SPACE TO POWER ON', cx - 6, 298);
    const width = ctx.measureText('PRESS SPACE TO POWER ON').width;
    ctx.globalAlpha = caret;
    ctx.fillRect(cx - 6 + width / 2 + 8, 284, 9, 16);
    ctx.globalAlpha = 1;
  } else {
    ctx.fillStyle = '#66FF00';
    ctx.font = 'bold 16px "JetBrains Mono", monospace';
    ctx.fillText('PRESS SPACE TO POWER ON', cx - 6, 286);
    const width = ctx.measureText('PRESS SPACE TO POWER ON').width;
    ctx.globalAlpha = caret;
    ctx.fillRect(cx - 6 + width / 2 + 8, 272, 9, 16);
    ctx.globalAlpha = 1;
  }

  // Footer
  ctx.fillStyle = 'rgba(255,255,255,0.42)';
  ctx.font = '12px "JetBrains Mono", monospace';
  ctx.fillText('SYSTEM: ONLINE  //  NODE: CC-LAB-01', cx, 328);
  ctx.textAlign = 'left';

  // Soft glass glare in the top-left corner
  const glare = ctx.createLinearGradient(22, 22, 220, 170);
  glare.addColorStop(0, 'rgba(255,255,255,0.06)');
  glare.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glare;
  ctx.fillRect(22, 22, w - 44, h - 44);

  // Scanlines
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  for (let y = 0; y < h; y += 3) {
    ctx.fillRect(0, y, w, 1);
  }
}

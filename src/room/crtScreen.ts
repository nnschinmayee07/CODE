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
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, w, h);

  // Subtle green phosphor wash
  const grad = ctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, 310);
  grad.addColorStop(0, highlighted ? 'rgba(102,255,0,0.22)' : 'rgba(102,255,0,0.12)');
  grad.addColorStop(1, 'rgba(0,0,0,0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Frame border
  ctx.strokeStyle = highlighted ? '#66FF00' : 'rgba(102,255,0,0.55)';
  ctx.lineWidth = highlighted ? 5 : 2;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  // Header bar
  ctx.fillStyle = '#66FF00';
  ctx.fillRect(18, 18, w - 36, 36);
  ctx.fillStyle = '#000000';
  ctx.font = 'bold 18px "JetBrains Mono", monospace';
  ctx.fillText('CODECLUB-OS v2.6 // MLRIT', 32, 42);

  // Spinning wireframe diamond in upper center (nod to Elite 1984 BBC Micro)
  const cx = w / 2;
  const cy = 148;
  const rx = Math.cos(t * 1.4) * 44;
  const ry = 36;
  ctx.strokeStyle = '#66FF00';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx, cy - ry);
  ctx.lineTo(cx + rx, cy);
  ctx.lineTo(cx, cy + ry);
  ctx.lineTo(cx - rx, cy);
  ctx.closePath();
  ctx.stroke();

  const rx2 = Math.sin(t * 1.4) * 44;
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx, cy - ry);
  ctx.lineTo(cx + rx2, cy);
  ctx.lineTo(cx, cy + ry);
  ctx.lineTo(cx - rx2, cy);
  ctx.closePath();
  ctx.stroke();

  // Horizontal equator line
  ctx.beginPath();
  ctx.moveTo(cx - 44, cy);
  ctx.lineTo(cx + 44, cy);
  ctx.stroke();

  // Center text
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 26px "JetBrains Mono", monospace';
  ctx.fillText('CODE CLUB MLRIT', cx, 234);

  const blink = Math.floor(t * 2.5) % 2 === 0;
  if (highlighted) {
    // Visitor is at the workstation: show the found prompt.
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px "JetBrains Mono", monospace';
    ctx.fillText('YOU FOUND YOUR TERMINAL', cx, 266);
    ctx.fillStyle = '#66FF00';
    ctx.font = 'bold 17px "JetBrains Mono", monospace';
    ctx.fillText(blink ? 'PRESS SPACE TO POWER ON _' : 'PRESS SPACE TO POWER ON  ', cx, 292);
  } else {
    ctx.fillStyle = '#66FF00';
    ctx.font = 'bold 17px "JetBrains Mono", monospace';
    ctx.fillText(
      blink ? '> PRESS SPACE TO POWER ON _' : '> PRESS SPACE TO POWER ON  ',
      cx,
      274
    );
  }

  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = '13px "JetBrains Mono", monospace';
  ctx.fillText('SYSTEM: ONLINE  |  NODE: CC-LAB-01', cx, 312);
  ctx.textAlign = 'left';

  // Scanlines
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  for (let y = 0; y < h; y += 4) {
    ctx.fillRect(0, y, w, 1.5);
  }
}

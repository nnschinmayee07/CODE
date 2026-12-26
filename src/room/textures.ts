import * as THREE from 'three';

// Procedural floor grid texture using only #000000, #66FF00, #FFFFFF.
export function createFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle white sub-grid
  ctx.strokeStyle = 'rgba(255,255,255,0.045)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Soft green tile border
  ctx.strokeStyle = 'rgba(102,255,0,0.16)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 510, 510);

  // Tiny corner markers
  ctx.fillStyle = 'rgba(102,255,0,0.8)';
  ctx.fillRect(1, 1, 5, 5);
  ctx.fillRect(506, 1, 5, 5);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 7);
  tex.anisotropy = 4;
  return tex;
}

// Soft radial glow texture for additive light pools on the floor.
export function createGlowTexture(rgba: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);
  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, rgba);
  grad.addColorStop(0.55, rgba.replace(/[\d.]+\)$/, '0.045)'));
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  return tex;
}

// Sleek canvas texture for wall posters / signage.
export function createPosterTexture(
  kicker: string,
  title: string,
  lines: string[],
  accentRight = false
): THREE.CanvasTexture {
  const W = 768;
  const H = 460;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, W, H);

  // Soft green sheen from the top edge
  const sheen = ctx.createLinearGradient(0, 0, 0, 220);
  sheen.addColorStop(0, 'rgba(102,255,0,0.1)');
  sheen.addColorStop(1, 'rgba(102,255,0,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, W, 220);

  // Faint wide grid
  ctx.strokeStyle = 'rgba(255,255,255,0.035)';
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y < H; y += 96) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Inner hairline frame
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, W - 40, H - 40);

  // Green corner brackets
  const L = 28;
  ctx.strokeStyle = '#66FF00';
  ctx.lineWidth = 3.5;
  [
    [20, 20, 1, 1],
    [W - 20, 20, -1, 1],
    [20, H - 20, 1, -1],
    [W - 20, H - 20, -1, -1],
  ].forEach(([x, y, sx, sy]) => {
    ctx.beginPath();
    ctx.moveTo(x + sx * L, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + sy * L);
    ctx.stroke();
  });

  // Kicker with a green tick
  ctx.fillStyle = '#66FF00';
  ctx.fillRect(52, 56, 26, 3);
  ctx.font = 'bold 18px "JetBrains Mono", monospace';
  ctx.fillText(kicker, 92, 64);

  // Title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 62px "Syne", "Space Grotesk", sans-serif';
  ctx.fillText(title, 50, 166);

  // Green accent bar + hairline rule
  const barW = accentRight ? 320 : 104;
  ctx.fillStyle = '#66FF00';
  ctx.fillRect(52, 192, barW, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(52 + barW + 14, 193, W - 104 - barW - 14, 2);

  // Body lines with green prompt markers
  lines.forEach((line, i) => {
    const y = 260 + i * 46;
    ctx.fillStyle = 'rgba(102,255,0,0.72)';
    ctx.font = 'bold 20px "JetBrains Mono", monospace';
    ctx.fillText('//', 52, y);
    ctx.fillStyle = 'rgba(255,255,255,0.84)';
    ctx.font = '23px "JetBrains Mono", monospace';
    ctx.fillText(line.replace(/^>\s*/, ''), 96, y);
  });

  // Footer coordinates
  ctx.fillStyle = 'rgba(255,255,255,0.38)';
  ctx.font = '15px "JetBrains Mono", monospace';
  ctx.fillText('MLRIT // HYDERABAD // 17.59°N 78.44°E', 52, 414);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

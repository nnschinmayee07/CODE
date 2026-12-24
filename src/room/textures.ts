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
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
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

  // Crisp green primary tile border
  ctx.strokeStyle = 'rgba(102,255,0,0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 510, 510);

  // Tiny corner markers
  ctx.fillStyle = '#66FF00';
  ctx.fillRect(0, 0, 6, 6);
  ctx.fillRect(506, 0, 6, 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 7);
  tex.anisotropy = 4;
  return tex;
}

// Crisp canvas texture for wall posters / signage.
export function createPosterTexture(
  kicker: string,
  title: string,
  lines: string[],
  accentRight = false
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 460;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 768, 460);

  // Subtle grid
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 768; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 460);
    ctx.stroke();
  }
  for (let y = 0; y < 460; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(768, y);
    ctx.stroke();
  }

  // Border
  ctx.strokeStyle = '#66FF00';
  ctx.lineWidth = 4;
  ctx.strokeRect(16, 16, 736, 428);

  // Top label
  ctx.fillStyle = '#66FF00';
  ctx.font = 'bold 20px "JetBrains Mono", monospace';
  ctx.fillText(kicker, 48, 72);

  // Title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 64px "Space Grotesk", sans-serif';
  ctx.fillText(title, 48, 162);

  // Green underline bar
  ctx.fillStyle = '#66FF00';
  ctx.fillRect(48, 188, accentRight ? 360 : 220, 6);

  // Body lines
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.font = '26px "JetBrains Mono", monospace';
  lines.forEach((line, i) => {
    ctx.fillText(line, 48, 258 + i * 48);
  });

  // Corner coordinates
  ctx.fillStyle = 'rgba(102,255,0,0.65)';
  ctx.font = '16px "JetBrains Mono", monospace';
  ctx.fillText('MLRIT // HYDERABAD // 17.59°N 78.44°E', 48, 412);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  return tex;
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';

export interface ProceduralTextureSet {
  solarCell: THREE.CanvasTexture;
  pcbBoard: THREE.CanvasTexture;
  brushedMetal: THREE.CanvasTexture;
  copperWinding: THREE.CanvasTexture;
  radialShadow: THREE.CanvasTexture;
  studioGrid: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  // 1. Monocrystalline Solar PV Cell Texture
  const [solarCanvas, sCtx] = makeCanvas(512, 512);
  sCtx.fillStyle = '#0a1938';
  sCtx.fillRect(0, 0, 512, 512);

  const cols = 6;
  const rows = 6;
  const cw = 512 / cols;
  const ch = 512 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cw;
      const y = r * ch;
      const grad = sCtx.createLinearGradient(x, y, x + cw, y + ch);
      grad.addColorStop(0, '#0f2554');
      grad.addColorStop(0.5, '#13326e');
      grad.addColorStop(1, '#0b1c40');
      sCtx.fillStyle = grad;
      sCtx.fillRect(x + 3, y + 3, cw - 6, ch - 6);

      // Fine vertical silver fingers
      sCtx.strokeStyle = 'rgba(186, 230, 253, 0.18)';
      sCtx.lineWidth = 1;
      for (let f = 1; f <= 4; f++) {
        const fx = x + (cw * f) / 5;
        sCtx.beginPath();
        sCtx.moveTo(fx, y + 4);
        sCtx.lineTo(fx, y + ch - 4);
        sCtx.stroke();
      }

      // Main silver horizontal busbars
      sCtx.fillStyle = 'rgba(226, 232, 240, 0.55)';
      sCtx.fillRect(x + 3, y + ch * 0.33, cw - 6, 1.5);
      sCtx.fillRect(x + 3, y + ch * 0.67, cw - 6, 1.5);

      // Monocrystalline diamond corner chamfers
      sCtx.fillStyle = '#d4e2f4';
      const d = 5;
      sCtx.beginPath();
      sCtx.moveTo(x + 2, y + 2);
      sCtx.lineTo(x + 2 + d, y + 2);
      sCtx.lineTo(x + 2, y + 2 + d);
      sCtx.closePath();
      sCtx.fill();
    }
  }
  const solarCell = new THREE.CanvasTexture(solarCanvas);
  solarCell.colorSpace = THREE.SRGBColorSpace;
  solarCell.anisotropy = maxAnisotropy;

  // 2. PCB Solder Mask & Copper Trace Texture (Arduino / ESP32)
  const [pcbCanvas, pCtx] = makeCanvas(512, 512);
  pCtx.fillStyle = '#09343a';
  pCtx.fillRect(0, 0, 512, 512);

  // Diagonal & Manhattan traces
  pCtx.strokeStyle = '#125c63';
  pCtx.lineWidth = 3;
  for (let i = 0; i < 28; i++) {
    const startY = 24 + i * 17;
    pCtx.beginPath();
    pCtx.moveTo(16, startY);
    pCtx.lineTo(140 + (i % 5) * 28, startY);
    pCtx.lineTo(190 + (i % 5) * 28, startY + (i % 2 === 0 ? 18 : -18));
    pCtx.lineTo(480, startY + (i % 2 === 0 ? 18 : -18));
    pCtx.stroke();
  }

  // Gold plated vias & silkscreen markings
  pCtx.fillStyle = '#e5b84b';
  for (let i = 0; i < 18; i++) {
    const vx = 40 + (i * 73) % 440;
    const vy = 40 + (i * 131) % 430;
    pCtx.beginPath();
    pCtx.arc(vx, vy, 4.5, 0, Math.PI * 2);
    pCtx.fill();
    pCtx.fillStyle = '#041a1d';
    pCtx.beginPath();
    pCtx.arc(vx, vy, 2, 0, Math.PI * 2);
    pCtx.fill();
    pCtx.fillStyle = '#e5b84b';
  }

  pCtx.fillStyle = 'rgba(226, 248, 255, 0.72)';
  pCtx.font = 'bold 18px monospace';
  pCtx.fillText('ESP32-S3 // AIUB EEE', 32, 46);
  pCtx.font = '12px monospace';
  pCtx.fillText('3V3  GND  TX0  RX0  ADC1  PWM  SDA  SCL', 32, 480);

  const pcbBoard = new THREE.CanvasTexture(pcbCanvas);
  pcbBoard.colorSpace = THREE.SRGBColorSpace;
  pcbBoard.anisotropy = maxAnisotropy;

  // 3. Brushed Metal Roughness/Albedo Grain Texture
  const [metalCanvas, mCtx] = makeCanvas(256, 256);
  mCtx.fillStyle = '#9ea9b8';
  mCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const shade = 140 + Math.floor(Math.sin(y * 0.73) * 18 + (y % 5) * 5);
    mCtx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 10})`;
    mCtx.fillRect(0, y, 256, 1.5);
  }
  const brushedMetal = new THREE.CanvasTexture(metalCanvas);
  brushedMetal.colorSpace = THREE.SRGBColorSpace;
  brushedMetal.wrapS = THREE.RepeatWrapping;
  brushedMetal.wrapT = THREE.RepeatWrapping;
  brushedMetal.anisotropy = maxAnisotropy;

  // 4. Copper Wire Winding Texture
  const [copperCanvas, cCtx] = makeCanvas(256, 256);
  cCtx.fillStyle = '#b45309';
  cCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 5) {
    const grad = cCtx.createLinearGradient(0, y, 0, y + 5);
    grad.addColorStop(0, '#78350f');
    grad.addColorStop(0.45, '#f59e0b');
    grad.addColorStop(0.7, '#d97706');
    grad.addColorStop(1, '#78350f');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, y, 256, 5);
  }
  const copperWinding = new THREE.CanvasTexture(copperCanvas);
  copperWinding.colorSpace = THREE.SRGBColorSpace;
  copperWinding.wrapS = THREE.RepeatWrapping;
  copperWinding.wrapT = THREE.RepeatWrapping;
  copperWinding.repeat.set(2, 3);
  copperWinding.anisotropy = maxAnisotropy;

  // 5. Soft Warm Umber Contact Shadow Texture
  const [shadowCanvas, shCtx] = makeCanvas(256, 256);
  const shGrad = shCtx.createRadialGradient(128, 128, 8, 128, 128, 124);
  shGrad.addColorStop(0, 'rgba(42, 28, 18, 0.52)');
  shGrad.addColorStop(0.48, 'rgba(42, 28, 18, 0.22)');
  shGrad.addColorStop(1, 'rgba(42, 28, 18, 0)');
  shCtx.fillStyle = shGrad;
  shCtx.fillRect(0, 0, 256, 256);
  const radialShadow = new THREE.CanvasTexture(shadowCanvas);

  // 6. Subtle Architectural Drafting Turntable Calibration Ring (Warm Bronze — Zero Neon AI Grid)
  const [gridCanvas, gCtx] = makeCanvas(512, 512);
  gCtx.clearRect(0, 0, 512, 512);
  gCtx.strokeStyle = 'rgba(166, 122, 91, 0.14)';
  gCtx.lineWidth = 1.25;
  [92, 162, 228].forEach((r) => {
    gCtx.beginPath();
    gCtx.arc(256, 256, r, 0, Math.PI * 2);
    gCtx.stroke();
  });
  gCtx.strokeStyle = 'rgba(166, 122, 91, 0.08)';
  gCtx.lineWidth = 1;
  for (let a = 0; a < 24; a++) {
    const rad = (a * Math.PI) / 12;
    const inner = a % 2 === 0 ? 156 : 218;
    gCtx.beginPath();
    gCtx.moveTo(256 + Math.cos(rad) * inner, 256 + Math.sin(rad) * inner);
    gCtx.lineTo(256 + Math.cos(rad) * 234, 256 + Math.sin(rad) * 234);
    gCtx.stroke();
  }
  const studioGrid = new THREE.CanvasTexture(gridCanvas);
  studioGrid.colorSpace = THREE.SRGBColorSpace;
  studioGrid.anisotropy = maxAnisotropy;

  return {
    solarCell,
    pcbBoard,
    brushedMetal,
    copperWinding,
    radialShadow,
    studioGrid,
    dispose: () => {
      solarCell.dispose();
      pcbBoard.dispose();
      brushedMetal.dispose();
      copperWinding.dispose();
      radialShadow.dispose();
      studioGrid.dispose();
    },
  };
}

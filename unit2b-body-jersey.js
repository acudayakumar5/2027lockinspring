(() => {
  const L = window.LockIn;
  if (!L) return;

  const clamp = L.clamp || ((n, a, b) => Math.max(a, Math.min(b, Number.isFinite(n) ? n : a)));
  const safeR = (v, min = 1) => Math.max(min, Number.isFinite(v) ? v : min);

  function hexRgb(hex, fallback = [29, 21, 18]) {
    const c = String(hex || '').replace('#', '').trim();
    if (c.length === 3) {
      return [
        parseInt(c[0] + c[0], 16),
        parseInt(c[1] + c[1], 16),
        parseInt(c[2] + c[2], 16)
      ];
    }
    if (c.length === 6) {
      const r = parseInt(c.slice(0, 2), 16);
      const g = parseInt(c.slice(2, 4), 16);
      const b = parseInt(c.slice(4, 6), 16);
      if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r, g, b];
    }
    return fallback;
  }

  function shiftHex(hex, delta) {
    const [r, g, b] = hexRgb(hex);
    const cl = (v) => Math.max(0, Math.min(255, Math.round(v + delta)));
    return `rgb(${cl(r)},${cl(g)},${cl(b)})`;
  }

  function rgba(hex, alpha) {
    const [r, g, b] = hexRgb(hex);
    return `rgba(${r},${g},${b},${clamp(alpha, 0, 1)})`;
  }

  function drawBuzzFadeCanvas(ctx, cx, cy, headW, headTop, scale, hair, dark, hi, volN) {
    const fadeDepth = (10 + volN * 10) * scale;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - headW * 1.15, cy + 2 * scale);
    ctx.bezierCurveTo(
      cx - headW * 1.15, headTop - 8 * scale,
      cx + headW * 1.15, headTop - 8 * scale,
      cx + headW * 1.15, cy + 2 * scale
    );
    ctx.lineTo(cx + headW * 1.05, headTop + fadeDepth + 8 * scale);
    ctx.quadraticCurveTo(cx, headTop + fadeDepth - 2 * scale, cx - headW * 1.05, headTop + fadeDepth + 8 * scale);
    ctx.closePath();
    ctx.fillStyle = dark;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx - headW * 1.08, headTop + fadeDepth + 3 * scale);
    ctx.bezierCurveTo(
      cx - headW * 0.7, headTop - 2 * scale,
      cx + headW * 0.7, headTop - 2 * scale,
      cx + headW * 1.08, headTop + fadeDepth + 3 * scale
    );
    ctx.lineTo(cx + headW * 1.08, headTop - 8 * scale);
    ctx.lineTo(cx - headW * 1.08, headTop - 8 * scale);
    ctx.closePath();
    ctx.fillStyle = rgba(hair, 0.92);
    ctx.fill();

    const ticks = [-0.78, -0.58, -0.38, -0.18, 0, 0.18, 0.38, 0.58, 0.78];
    ctx.strokeStyle = rgba(hi, 0.28);
    ctx.lineWidth = safeR(1.2 * scale, 0.8);
    ctx.lineCap = 'round';
    ticks.forEach((t, i) => {
      const x = cx + headW * t;
      const edgeFactor = 1 - Math.abs(t) * 0.55;
      const y1 = headTop + (14 + (1 - edgeFactor) * 10) * scale;
      const y2 = y1 - (5 + (i % 3) * 2.2) * (0.45 + volN * 0.65) * scale;
      ctx.beginPath();
      ctx.moveTo(x, y1);
      ctx.lineTo(x + t * 2.5 * scale, y2);
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawScallopedWavesCanvas(ctx, style, cx, cy, headW, headTop, scale, hair, dark, hi, volN, sweepN, includeBack) {
    const isCurtain = style === 'textured-curtain-2a';
    const isFlow = style === 'swept-flow-2b';
    const crownH = ((isCurtain ? 11 : 8) + volN * (isFlow ? 18 : 14)) * scale;
    const shift = sweepN * (isFlow ? 10 : 5.5) * scale;
    const midX = cx + shift * 0.6;

    if (includeBack) {
      const backCrownY = headTop - crownH;
      const sideDrop = (isCurtain ? cy - 2 : cy - 9) * scale;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - headW * 1.04, sideDrop);
      ctx.bezierCurveTo(
        cx - headW * 1.12, headTop - 4 * scale,
        midX - headW * 0.45, backCrownY,
        midX + headW * 0.1, backCrownY - 2 * scale
      );
      ctx.bezierCurveTo(
        midX + headW * 0.65, backCrownY,
        cx + headW * 1.12, headTop - 4 * scale,
        cx + headW * 1.04, sideDrop
      );
      ctx.lineTo(cx + headW * 0.88, headTop + 12 * scale);
      ctx.lineTo(cx - headW * 0.88, headTop + 12 * scale);
      ctx.closePath();
      ctx.fillStyle = dark;
      ctx.fill();
      ctx.restore();
      return;
    }

    ctx.save();
    const lobes = [-0.82, -0.5, -0.18, 0.16, 0.5, 0.82];
    lobes.forEach((pos, idx) => {
      const lx = cx + headW * pos + shift * (1 - Math.abs(pos) * 0.35);
      const waveOffset = Math.sin(idx * 1.45 + sweepN * 2.2) * 3.2 * scale;
      const ly = headTop + (4 + Math.abs(pos) * 9) * scale + waveOffset;
      const rx = safeR(headW * (0.24 + (idx % 2) * 0.04), 2);
      const ry = safeR((6.5 + volN * 6.5) * (1 - Math.abs(pos) * 0.18) * scale, 2);

      ctx.beginPath();
      ctx.ellipse(lx, ly, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = rgba(idx % 2 === 0 ? hair : dark, idx % 2 === 0 ? 0.96 : 0.72);
      ctx.fill();
    });

    ctx.strokeStyle = rgba(hi, 0.45);
    ctx.lineWidth = safeR(1.8 * scale, 1);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - headW * 0.62 + shift * 0.3, headTop + 3 * scale);
    ctx.quadraticCurveTo(midX - 10 * scale, headTop - crownH * 0.65, cx - 4 * scale + shift * 0.5, headTop + 1 * scale);
    ctx.moveTo(cx + 2 * scale + shift * 0.5, headTop + 2 * scale);
    ctx.quadraticCurveTo(midX + 14 * scale, headTop - crownH * 0.72, cx + headW * 0.64 + shift * 0.4, headTop + 5 * scale);
    ctx.stroke();
    ctx.restore();
  }

  function drawFacialHair(ctx, opts) {
    const av = opts.avatar || {};
    const type = av.facialHair || 'none';
    if (type === 'none') return;

    const hair = av.hairColor || '#1d1512';
    const scale = opts.scale || 1;
    const chin = (clamp(Number(av.chinHeight) || 50, 0, 100) - 50) / 50;
    const alpha = type === 'stubble' ? 0.25 : 0.82;

    ctx.save();
    ctx.fillStyle = rgba(hair, alpha);
    ctx.beginPath();
    if (type === 'goatee') {
      ctx.ellipse(opts.cx, opts.cy + (29 + chin * 3) * scale, safeR(8.5 * scale, 2), safeR(10 * scale, 2), 0, 0, Math.PI * 2);
    } else {
      ctx.moveTo(opts.cx - opts.headW * 0.82, opts.cy + 12 * scale);
      ctx.quadraticCurveTo(opts.cx, opts.headBot + 8 * scale, opts.cx + opts.headW * 0.82, opts.cy + 12 * scale);
      ctx.lineTo(opts.cx + opts.headW * 0.65, opts.cy + 34 * scale);
      ctx.quadraticCurveTo(opts.cx, opts.cy + 39 * scale, opts.cx - opts.headW * 0.65, opts.cy + 34 * scale);
      ctx.closePath();
    }
    ctx.fill();
    ctx.restore();
  }

  L.HairEngine = {
    drawBack(ctx, opts) {
      const av = opts.avatar || {};
      const volN = clamp(Number(av.hairVolume) ?? 55, 0, 100) / 100;
      if (volN <= 0.01) return;

      const style = av.hairStyle || 'messy-wavy-2ab';
      if (style === 'short-athletic') return;

      const sweepN = (clamp(Number(av.hairSweep) ?? 50, 0, 100) - 50) / 50;
      const hair = av.hairColor || '#1d1512';
      const dark = shiftHex(hair, -28);
      const hi = shiftHex(hair, 36);
      const effVol = style === 'classic-taper' ? volN * 0.55 : volN;
      const effSweep = style === 'classic-taper' ? sweepN * 0.4 : sweepN;

      drawScallopedWavesCanvas(ctx, style, opts.cx, opts.cy, opts.headW, opts.headTop, opts.scale || 1, hair, dark, hi, effVol, effSweep, true);
    },

    drawFront(ctx, opts) {
      const av = opts.avatar || {};
      const volN = clamp(Number(av.hairVolume) ?? 55, 0, 100) / 100;
      if (volN <= 0.01) return;

      const style = av.hairStyle || 'messy-wavy-2ab';
      const sweepN = (clamp(Number(av.hairSweep) ?? 50, 0, 100) - 50) / 50;
      const hair = av.hairColor || '#1d1512';
      const dark = shiftHex(hair, -28);
      const hi = shiftHex(hair, 36);
      const scale = opts.scale || 1;

      if (style === 'short-athletic') {
        drawBuzzFadeCanvas(ctx, opts.cx, opts.cy, opts.headW, opts.headTop, scale, hair, dark, hi, volN);
        return;
      }

      const effVol = style === 'classic-taper' ? volN * 0.55 : volN;
      const effSweep = style === 'classic-taper' ? sweepN * 0.4 : sweepN;
      drawScallopedWavesCanvas(ctx, style, opts.cx, opts.cy, opts.headW, opts.headTop, scale, hair, dark, hi, effVol, effSweep, false);
    },

    drawFacialHair
  };
})();

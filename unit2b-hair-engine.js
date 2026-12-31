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
    const fadeDepth = (10 + volN * 8) * scale;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - headW * 1.06, headTop + 26 * scale);
    ctx.bezierCurveTo(
      cx - headW * 1.06, headTop - 6 * scale,
      cx + headW * 1.06, headTop - 6 * scale,
      cx + headW * 1.06, headTop + 26 * scale
    );
    ctx.lineTo(cx + headW * 0.96, headTop + fadeDepth + 6 * scale);
    ctx.quadraticCurveTo(cx, headTop + fadeDepth, cx - headW * 0.96, headTop + fadeDepth + 6 * scale);
    ctx.closePath();
    ctx.fillStyle = dark;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx - headW * 1.02, headTop + fadeDepth + 2 * scale);
    ctx.quadraticCurveTo(cx, headTop - 6 * scale, cx + headW * 1.02, headTop + fadeDepth + 2 * scale);
    ctx.lineTo(cx + headW * 1.02, headTop - 6 * scale);
    ctx.lineTo(cx - headW * 1.02, headTop - 6 * scale);
    ctx.closePath();
    ctx.fillStyle = rgba(hair, 0.92);
    ctx.fill();

    ctx.strokeStyle = rgba(hi, 0.25);
    ctx.lineWidth = safeR(1.1 * scale, 0.8);
    ctx.lineCap = 'round';
    for (let i = -3; i <= 3; i++) {
      const x = cx + headW * (i * 0.22);
      const y = headTop + (10 + Math.abs(i) * 2) * scale;
      ctx.beginPath();
      ctx.moveTo(x, y + 5 * scale);
      ctx.lineTo(x, y - 2 * scale);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawScallopedWavesCanvas(ctx, style, cx, cy, headW, headTop, scale, hair, dark, hi, volN, sweepN, includeBack) {
    const isCurtain = style === 'textured-curtain-2a';
    const isFlow = style === 'swept-flow-2b';
    // Keep a usable floor even at very low slider values so the silhouette never collapses
    const effVol = Math.max(volN, 0.28);
    const crownH = ((isCurtain ? 12 : 9) + effVol * (isFlow ? 16 : 12)) * scale;
    const shift = sweepN * (isFlow ? 8 : 4.5) * scale;
    const midX = cx + shift * 0.55;

    if (includeBack) {
      const backCrownY = headTop - crownH * 0.92;
      const sideStopY = headTop + (isCurtain ? 38 : 28) * scale;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - headW * 1.05, sideStopY);
      ctx.bezierCurveTo(
        cx - headW * 1.12, headTop + 2 * scale,
        midX - headW * 0.45, backCrownY,
        midX + headW * 0.08, backCrownY - 2 * scale
      );
      ctx.bezierCurveTo(
        midX + headW * 0.65, backCrownY,
        cx + headW * 1.12, headTop + 2 * scale,
        cx + headW * 1.05, sideStopY
      );
      ctx.lineTo(cx + headW * 0.9, headTop + 14 * scale);
      ctx.lineTo(cx - headW * 0.9, headTop + 14 * scale);
      ctx.closePath();
      ctx.fillStyle = dark;
      ctx.fill();
      ctx.restore();
      return;
    }

    ctx.save();
    // Clip front waves so they hug the upper head instead of turning into side curtains
    ctx.beginPath();
    ctx.rect(cx - headW * 1.35, headTop - crownH - 18 * scale, headW * 2.7, crownH + 58 * scale);
    ctx.clip();

    const lobes = [-0.78, -0.46, -0.15, 0.16, 0.48, 0.78];
    lobes.forEach((pos, idx) => {
      const lx = cx + headW * pos + shift * (1 - Math.abs(pos) * 0.35);
      const waveOffset = Math.sin(idx * 1.45 + sweepN * 2.2) * 2.6 * scale;
      const ly = headTop + (6 + Math.abs(pos) * 7) * scale + waveOffset;
      const rx = safeR(headW * (0.25 + (idx % 2) * 0.04), 2);
      const ry = safeR((7.5 + effVol * 6.5) * (1 - Math.abs(pos) * 0.15) * scale, 2);

      ctx.beginPath();
      ctx.ellipse(lx, ly, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = rgba(idx % 2 === 0 ? hair : dark, idx % 2 === 0 ? 0.98 : 0.76);
      ctx.fill();
    });

    ctx.strokeStyle = rgba(hi, 0.42);
    ctx.lineWidth = safeR(1.7 * scale, 1);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - headW * 0.58 + shift * 0.3, headTop + 5 * scale);
    ctx.quadraticCurveTo(midX - 10 * scale, headTop - crownH * 0.65, cx - 4 * scale + shift * 0.5, headTop + 3 * scale);
    ctx.moveTo(cx + 4 * scale + shift * 0.5, headTop + 4 * scale);
    ctx.quadraticCurveTo(midX + 12 * scale, headTop - crownH * 0.68, cx + headW * 0.6 + shift * 0.4, headTop + 7 * scale);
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

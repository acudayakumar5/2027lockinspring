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

  function drawBackWaves(ctx, av, cx, cy, headW, headTop, scale, volN, sweepN) {
    const style = av.hairStyle || 'messy-wavy-2ab';
    if (style === 'short-athletic') return;

    const hair = av.hairColor || '#1d1512';
    const dark = shiftHex(hair, -28);
    const lift = safeR((12 + volN * 28) * scale, 4);
    const sweep = sweepN * 18 * scale;
    const flow = style === 'swept-flow-2b' ? sweep * 0.75 : sweep * 0.35;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - headW * 1.18, cy + 26 * scale);
    ctx.bezierCurveTo(
      cx - headW * 1.32 + flow * 0.4, headTop - lift * 0.85,
      cx - 22 * scale + flow, headTop - lift * 1.45,
      cx + 10 * scale + flow, headTop - lift * 1.35
    );
    ctx.bezierCurveTo(
      cx + headW * 1.3 + flow * 0.6, headTop - lift * 0.9,
      cx + headW * 1.22, cy + 26 * scale,
      cx + headW * 0.92, cy + 12 * scale
    );
    ctx.lineTo(cx - headW * 0.92, cy + 12 * scale);
    ctx.closePath();
    ctx.fillStyle = dark;
    ctx.fill();
    ctx.restore();
  }

  function drawFrontWaves(ctx, av, cx, cy, headW, headTop, scale, volN, sweepN) {
    const style = av.hairStyle || 'messy-wavy-2ab';
    const hair = av.hairColor || '#1d1512';
    const hi = shiftHex(hair, 36);
    const lift = safeR((10 + volN * 26) * scale, 3);
    const sweep = sweepN * 16 * scale;
    const flow = style === 'swept-flow-2b' ? sweep * 0.72 : sweep * 0.38;

    ctx.save();
    const grad = ctx.createLinearGradient(cx - headW, headTop - lift * 1.3, cx + headW, cy + 24 * scale);
    grad.addColorStop(0, shiftHex(hair, 22));
    grad.addColorStop(0.55, hair);
    grad.addColorStop(1, shiftHex(hair, -22));
    ctx.fillStyle = grad;

    ctx.beginPath();
    if (style === 'short-athletic') {
      ctx.moveTo(cx - headW * 0.98, cy - 8 * scale);
      ctx.quadraticCurveTo(cx + flow * 0.25, headTop - lift * 0.45, cx + headW * 0.98, cy - 8 * scale);
      ctx.quadraticCurveTo(cx, headTop + 14 * scale, cx - headW * 0.98, cy - 8 * scale);
    } else if (style === 'classic-taper') {
      ctx.moveTo(cx - headW * 1.04, cy + 10 * scale);
      ctx.bezierCurveTo(
        cx - headW * 1.08, headTop - lift * 0.7,
        cx + headW * 1.08, headTop - lift * 0.7,
        cx + headW * 1.04, cy + 10 * scale
      );
      ctx.quadraticCurveTo(cx + flow * 0.4, headTop + 10 * scale, cx - headW * 1.04, cy + 10 * scale);
    } else {
      const curtainDip = style === 'textured-curtain-2a' ? 14 * scale : 4 * scale;
      ctx.moveTo(cx - headW * 1.15, cy + 18 * scale);
      ctx.bezierCurveTo(
        cx - headW * 1.2 + flow * 0.3, headTop - lift * 0.75,
        cx - headW * 0.42 + flow * 0.6, headTop - lift * 1.28,
        cx + flow * 0.7, headTop - lift * 1.02
      );
      ctx.bezierCurveTo(
        cx + headW * 0.55 + flow, headTop - lift * 1.32,
        cx + headW * 1.2 + flow * 0.5, headTop - lift * 0.72,
        cx + headW * 1.14, cy + 18 * scale
      );
      ctx.quadraticCurveTo(cx + headW * 0.58 + sweep * 0.3, headTop + 16 * scale + curtainDip, cx + sweep * 0.25, headTop + 26 * scale + curtainDip);
      ctx.quadraticCurveTo(cx - headW * 0.54, headTop + 16 * scale + curtainDip, cx - headW * 1.15, cy + 18 * scale);
    }
    ctx.closePath();
    ctx.fill();

    // S-curve wave ribbons (editorial sheen, never bubble clumps)
    if (style !== 'short-athletic') {
      ctx.strokeStyle = rgba(hi, 0.52);
      ctx.lineWidth = safeR(2.2 * scale, 1);
      ctx.lineCap = 'round';
      const bands = [-28, -8, 12, 28];
      for (const offset of bands) {
        const bx = cx + offset * scale;
        ctx.beginPath();
        ctx.moveTo(bx, headTop + 6 * scale);
        ctx.bezierCurveTo(
          bx + flow * 0.45 - 6 * scale, headTop - lift * 0.5,
          bx + flow * 0.8 + 7 * scale, headTop - lift * 0.9,
          bx + flow * 0.9, cy - 6 * scale
        );
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawFacialHair(ctx, av, cx, cy, headW, headBot, chin, scale) {
    const type = av.facialHair || 'none';
    if (type === 'none') return;

    const hair = av.hairColor || '#1d1512';
    const alpha = type === 'stubble' ? 0.28 : 0.84;

    ctx.save();
    ctx.fillStyle = rgba(hair, alpha);
    ctx.beginPath();
    if (type === 'goatee') {
      ctx.ellipse(cx, cy + (34 + chin * 4) * scale, safeR(11 * scale, 2), safeR(13 * scale, 2), 0, 0, Math.PI * 2);
    } else {
      ctx.moveTo(cx - headW * 0.88, cy + 14 * scale);
      ctx.quadraticCurveTo(cx, headBot + 10 * scale, cx + headW * 0.88, cy + 14 * scale);
      ctx.lineTo(cx + headW * 0.68, cy + 44 * scale);
      ctx.quadraticCurveTo(cx, cy + 50 * scale, cx - headW * 0.68, cy + 44 * scale);
      ctx.closePath();
    }
    ctx.fill();
    ctx.restore();
  }

  L.HairEngine = {
    drawBack(ctx, opts) {
      const av = opts.avatar || {};
      const volN = clamp(Number(av.hairVolume) || 55, 0, 100) / 100;
      const sweepN = (clamp(Number(av.hairSweep) || 50, 0, 100) - 50) / 50;
      drawBackWaves(ctx, av, opts.cx, opts.cy, opts.headW, opts.headTop, opts.scale || 1, volN, sweepN);
    },
    drawFront(ctx, opts) {
      const av = opts.avatar || {};
      const volN = clamp(Number(av.hairVolume) || 55, 0, 100) / 100;
      const sweepN = (clamp(Number(av.hairSweep) || 50, 0, 100) - 50) / 50;
      drawFrontWaves(ctx, av, opts.cx, opts.cy, opts.headW, opts.headTop, opts.scale || 1, volN, sweepN);
    },
    drawFacialHair(ctx, opts) {
      const av = opts.avatar || {};
      const chin = (clamp(Number(av.chinHeight) || 50, 0, 100) - 50) / 50;
      drawFacialHair(ctx, av, opts.cx, opts.cy, opts.headW, opts.headBot, chin, opts.scale || 1);
    }
  };
})();

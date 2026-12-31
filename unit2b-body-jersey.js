(() => {
  const L = window.LockIn;
  if (!L) return;

  const clamp = L.clamp || ((n, a, b) => Math.max(a, Math.min(b, Number.isFinite(n) ? n : a)));
  const esc = L.esc || ((s) => String(s ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])));

  function hexRgb(hex, fallback = [197, 138, 89]) {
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

  function getOutfitColors(eq) {
    const jItem = L.getItem ? L.getItem(eq?.jersey) : null;
    const sItem = L.getItem ? L.getItem(eq?.shorts) : null;
    const kItem = L.getItem ? L.getItem(eq?.shoes) : null;
    const slItem = L.getItem ? L.getItem(eq?.sleeve) : null;
    const hbItem = L.getItem ? L.getItem(eq?.headband) : null;
    const aItem = L.getItem ? L.getItem(eq?.aura) : null;

    return {
      jersey: jItem?.jersey || '#4b9cd3',
      trim: jItem?.trim || '#f8fafc',
      shorts: sItem?.shorts || '#1e3a5f',
      shortsTrim: sItem?.trim || jItem?.trim || '#f8fafc',
      shoe: kItem?.shoe || jItem?.jersey || '#4b9cd3',
      shoeSole: kItem?.sole || '#f8fafc',
      sleeve: slItem?.sleeve && slItem.sleeve !== 'none' ? slItem.sleeve : null,
      headband: hbItem?.color && hbItem.color !== 'none' ? hbItem.color : null,
      aura: aItem?.aura || '#38bdf8'
    };
  }

  function drawHead(ctx, s, cx, cy, scale, lookX, lookY, headbandColor = null) {
    const av = s.avatar || {};
    const skin = av.skinTone || '#c58a59';
    const hair = av.hairColor || '#1d1512';

    const jaw = (clamp(Number(av.jawWidth) || 50, 0, 100) - 50) / 50;
    const chin = (clamp(Number(av.chinHeight) || 50, 0, 100) - 50) / 50;
    const eyeScale = 0.75 + (clamp(Number(av.eyeSize) || 50, 0, 100) / 100) * 0.55;
    const eyeGap = (16 + (clamp(Number(av.eyeSpacing) || 50, 0, 100) / 100) * 8) * scale;
    const eyeTilt = (clamp(Number(av.eyeTilt) || 50, 0, 100) - 50) / 50;
    const browW = (2.2 + (clamp(Number(av.browThick) || 50, 0, 100) / 100) * 3.4) * scale;
    const noseW = (5.5 + (clamp(Number(av.noseWidth) || 50, 0, 100) / 100) * 6) * scale;
    const noseL = (12 + (clamp(Number(av.noseLength) || 50, 0, 100) / 100) * 8) * scale;
    const mouthW = (15 + (clamp(Number(av.mouthWidth) || 50, 0, 100) / 100) * 11) * scale;
    const lipF = (2 + (clamp(Number(av.lipFull) || 50, 0, 100) / 100) * 3.2) * scale;

    const headW = (41 + jaw * 8) * scale;
    const headTop = cy - 54 * scale;
    const headBot = cy + (50 + chin * 9) * scale;
    const px = lookX * 3.8 * scale;
    const py = lookY * 2.2 * scale;

    if (L.HairEngine?.drawBack) {
      L.HairEngine.drawBack(ctx, { avatar: av, cx, cy, headW, headTop, scale });
    }

    // Ears
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + dir * headW, cy + 4 * scale, 7.2 * scale, 13 * scale, dir * 0.14, 0, Math.PI * 2);
      ctx.fillStyle = shiftHex(skin, -18);
      ctx.fill();
    }

    // Sculpted Head
    ctx.save();
    const grad = ctx.createLinearGradient(cx - headW, headTop, cx + headW, headBot);
    grad.addColorStop(0, shiftHex(skin, 22));
    grad.addColorStop(0.58, skin);
    grad.addColorStop(1, shiftHex(skin, -28));

    ctx.beginPath();
    ctx.moveTo(cx, headTop);
    ctx.bezierCurveTo(cx + headW * 1.05, headTop, cx + headW * 1.06, cy + 8 * scale, cx + headW * (0.72 + jaw * 0.2), cy + 32 * scale);
    ctx.bezierCurveTo(cx + headW * 0.42, headBot - 2 * scale, cx + 10 * scale, headBot + 4 * scale, cx, headBot + 4 * scale);
    ctx.bezierCurveTo(cx - 10 * scale, headBot + 4 * scale, cx - headW * 0.42, headBot - 2 * scale, cx - headW * (0.72 + jaw * 0.2), cy + 32 * scale);
    ctx.bezierCurveTo(cx - headW * 1.06, cy + 8 * scale, cx - headW * 1.05, headTop, cx, headTop);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.clip();
    const rim = ctx.createRadialGradient(cx + headW * 0.78, cy - 8 * scale, 2, cx, cy, headW * 1.45);
    rim.addColorStop(0, 'rgba(125, 211, 252, 0.22)');
    rim.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = rim;
    ctx.fillRect(cx - headW * 1.5, headTop - 25 * scale, headW * 3, headBot - headTop + 50 * scale);
    ctx.restore();

    if (L.HairEngine?.drawFacialHair) {
      L.HairEngine.drawFacialHair(ctx, { avatar: av, cx, cy, headW, headBot, scale });
    }

    // Brows
    const eyeY = cy - 4 * scale;
    for (const dir of [-1, 1]) {
      const bx = cx + dir * eyeGap + px * 0.35;
      const by = eyeY - 11 * scale + py * 0.3;
      ctx.beginPath();
      ctx.moveTo(bx - dir * 10 * scale, by + eyeTilt * 3 * scale);
      ctx.quadraticCurveTo(bx, by - (4 + eyeTilt * 2) * scale, bx + dir * 10 * scale, by - eyeTilt * 2 * scale);
      ctx.strokeStyle = hair;
      ctx.lineWidth = browW;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // Eyes
    for (const dir of [-1, 1]) {
      const ex = cx + dir * eyeGap + px * 0.5;
      const ey = eyeY + py * 0.4;
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(-dir * eyeTilt * 0.2);
      ctx.beginPath();
      ctx.ellipse(0, 0, 8.8 * scale * eyeScale, 4.8 * scale * eyeScale, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px * 0.22, py * 0.18, 3.6 * scale * eyeScale, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px * 0.22 + 1.2 * scale, py * 0.18 - 1.3 * scale, 1.2 * scale, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.restore();
    }

    // Nose & Mouth
    const nx = cx + px * 0.4;
    const ny = eyeY + 2 * scale;
    ctx.beginPath();
    ctx.moveTo(nx - 2 * scale, ny);
    ctx.lineTo(nx - noseW * 0.45, ny + noseL);
    ctx.quadraticCurveTo(nx, ny + noseL + 4 * scale, nx + noseW * 0.45, ny + noseL);
    ctx.strokeStyle = shiftHex(skin, -34);
    ctx.lineWidth = 1.9 * scale;
    ctx.lineCap = 'round';
    ctx.stroke();

    const my = cy + 29 * scale + chin * 2 * scale;
    const mx = cx + px * 0.3;
    ctx.beginPath();
    ctx.moveTo(mx - mouthW * 0.5, my);
    ctx.quadraticCurveTo(mx, my + lipF * 1.6, mx + mouthW * 0.5, my);
    ctx.strokeStyle = shiftHex(skin, -36);
    ctx.lineWidth = lipF;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Headband + Front Waves
    if (headbandColor) {
      ctx.beginPath();
      ctx.roundRect(cx - headW * 0.96, headTop + 18 * scale, headW * 1.92, 10 * scale, 5 * scale);
      ctx.fillStyle = headbandColor;
      ctx.fill();
    }

    if (L.HairEngine?.drawFront) {
      L.HairEngine.drawFront(ctx, { avatar: av, cx, cy, headW, headTop, scale });
    }
  }

  L.BodyJersey = {
    drawFullBody(ctx, w, h, s, opts = {}) {
      const lookX = clamp(opts.lookX ?? 0, -1, 1);
      const lookY = clamp(opts.lookY ?? 0, -1, 1);
      const closeup = Boolean(opts.closeup);

      const av = s.avatar || {};
      const eq = s.equipped || {};
      const { jersey, trim, shorts, shortsTrim, shoe, shoeSole, sleeve, headband, aura } = getOutfitColors(eq);
      const skin = av.skinTone || '#c58a59';
      const num = esc(s.player?.jersey || '27');

      // Studio backdrop
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.22, 18, w * 0.5, h * 0.55, h * 0.75);
      bg.addColorStop(0, rgba(aura, 0.2));
      bg.addColorStop(0.65, 'rgba(7, 15, 34, 0.95)');
      bg.addColorStop(1, 'rgba(2, 6, 17, 1)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      if (closeup) {
        drawHead(ctx, s, w * 0.5, h * 0.53, 2.25, lookX, lookY, headband);
        return;
      }

      const floorY = h - 38;
      const pedGrad = ctx.createRadialGradient(w * 0.5, floorY, 8, w * 0.5, floorY, 132);
      pedGrad.addColorStop(0, rgba(aura, 0.52));
      pedGrad.addColorStop(1, rgba(aura, 0));
      ctx.fillStyle = pedGrad;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, floorY, 128, 24, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = aura;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, floorY, 102, 16, 0, 0, Math.PI * 2);
      ctx.stroke();

      const hN = (clamp(Number(av.heightIn) || 73, 62, 84) - 62) / 22;
      const wN = (clamp(Number(av.weightLbs) || 175, 120, 260) - 120) / 140;
      const bfN = (clamp(Number(av.bodyFat) || 12, 6, 30) - 6) / 24;

      const cx = w * 0.5 + lookX * 8;
      const scaleY = 0.94 + hN * 0.1;
      const shoulderW = 68 + wN * 20 + bfN * 8;
      const waistW = 40 + wN * 13 + bfN * 14;
      const hipW = 46 + wN * 13 + bfN * 12;
      const legW = 22 + wN * 7 + bfN * 4;

      const neckY = 124;
      const shoulderY = 150;
      const waistY = shoulderY + 112 * scaleY;
      const hipY = waistY + 46 * scaleY;
      const shoeY = floorY - 8;

      // Legs
      for (const dir of [-1, 1]) {
        const lx = cx + dir * (hipW * 0.52);
        const legGrad = ctx.createLinearGradient(lx - legW, hipY, lx + legW, shoeY);
        legGrad.addColorStop(0, shiftHex(skin, 8));
        legGrad.addColorStop(0.6, skin);
        legGrad.addColorStop(1, shiftHex(skin, -26));
        ctx.beginPath();
        ctx.moveTo(lx - legW * 0.55, hipY - 8);
        ctx.quadraticCurveTo(lx - legW * 0.6, (hipY + shoeY) * 0.5, lx - legW * 0.42, shoeY - 30);
        ctx.lineTo(lx + legW * 0.42, shoeY - 30);
        ctx.quadraticCurveTo(lx + legW * 0.6, (hipY + shoeY) * 0.5, lx + legW * 0.55, hipY - 8);
        ctx.closePath();
        ctx.fillStyle = legGrad;
        ctx.fill();

        ctx.beginPath();
        ctx.roundRect(lx - legW * 0.48, shoeY - 34, legW * 0.96, 28, 5);
        ctx.fillStyle = '#e2e8f0';
        ctx.fill();

        ctx.beginPath();
        ctx.roundRect(lx - legW * 0.58 + dir * 5, shoeY - 12, legW * 1.28, 18, 7);
        ctx.fillStyle = shoe;
        ctx.fill();
        ctx.strokeStyle = shoeSole;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }

      // Shorts
      ctx.beginPath();
      ctx.moveTo(cx - waistW, waistY - 6);
      ctx.lineTo(cx + waistW, waistY - 6);
      ctx.lineTo(cx + hipW + 11, hipY + 12);
      ctx.lineTo(cx + 5, hipY + 6);
      ctx.lineTo(cx, hipY + 20);
      ctx.lineTo(cx - 5, hipY + 6);
      ctx.lineTo(cx - hipW - 11, hipY + 12);
      ctx.closePath();
      ctx.fillStyle = shorts;
      ctx.fill();
      ctx.strokeStyle = shortsTrim;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Arms
      const armThick = 17 + wN * 6 + bfN * 4;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + dir * (shoulderW - 10), shoulderY + 12);
        ctx.bezierCurveTo(
          cx + dir * (shoulderW + 22), shoulderY + 56,
          cx + dir * (shoulderW + 20), waistY - 18,
          cx + dir * (shoulderW + 6), waistY + 18
        );
        ctx.strokeStyle = skin;
        ctx.lineWidth = armThick;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Shooting sleeve on right arm
        if (sleeve && dir === 1) {
          ctx.beginPath();
          ctx.moveTo(cx + shoulderW + 14, shoulderY + 52);
          ctx.bezierCurveTo(
            cx + shoulderW + 20, waistY - 18,
            cx + shoulderW + 9, waistY + 6,
            cx + shoulderW + 6, waistY + 22
          );
          ctx.strokeStyle = sleeve;
          ctx.lineWidth = armThick * 0.96;
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }

      // Neck
      ctx.beginPath();
      ctx.roundRect(cx - 14, neckY - 8, 28, 36, 10);
      ctx.fillStyle = shiftHex(skin, -24);
      ctx.fill();

      // Jersey Torso
      const jGrad = ctx.createLinearGradient(cx - shoulderW, shoulderY, cx + shoulderW, waistY);
      jGrad.addColorStop(0, shiftHex(jersey, 24));
      jGrad.addColorStop(0.5, jersey);
      jGrad.addColorStop(1, shiftHex(jersey, -24));
      ctx.beginPath();
      ctx.moveTo(cx - shoulderW * 0.74, shoulderY);
      ctx.quadraticCurveTo(cx, shoulderY + 12, cx + shoulderW * 0.74, shoulderY);
      ctx.lineTo(cx + waistW, waistY);
      ctx.quadraticCurveTo(cx, waistY + 10, cx - waistW, waistY);
      ctx.closePath();
      ctx.fillStyle = jGrad;
      ctx.fill();
      ctx.strokeStyle = trim;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Side trim
      ctx.strokeStyle = rgba(trim, 0.55);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - shoulderW * 0.68, shoulderY + 14);
      ctx.lineTo(cx - waistW + 4, waistY - 4);
      ctx.moveTo(cx + shoulderW * 0.68, shoulderY + 14);
      ctx.lineTo(cx + waistW - 4, waistY - 4);
      ctx.stroke();

      ctx.fillStyle = trim;
      ctx.font = '900 42px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(num, cx, shoulderY + (waistY - shoulderY) * 0.56);

      drawHead(ctx, s, cx, 86, 0.92, lookX, lookY, headband);
    }
  };
})();

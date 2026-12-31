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

  function buildBuzzFadeSVG(cx, cy, headW, headTop, hair, dark, hi, volN) {
    const fadeDepth = 10 + volN * 10;
    const ticks = [-0.78, -0.58, -0.38, -0.18, 0, 0.18, 0.38, 0.58, 0.78]
      .map((t, i) => {
        const x = cx + headW * t;
        const edgeFactor = 1 - Math.abs(t) * 0.55;
        const y1 = headTop + 14 + (1 - edgeFactor) * 10;
        const y2 = y1 - (5 + (i % 3) * 2.2) * (0.45 + volN * 0.65);
        return `<line x1="${x.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${(x + t * 2.5).toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${hi}" stroke-width="1.2" stroke-linecap="round" opacity="0.28" />`;
      })
      .join('');

    return `
      <g id="hairBuzzFade" clip-path="url(#hsHeadClip)">
        <path d="M${(cx - headW * 1.15).toFixed(1)} ${(cy + 2).toFixed(1)}
                 C${(cx - headW * 1.15).toFixed(1)} ${(headTop - 8).toFixed(1)},
                  ${(cx + headW * 1.15).toFixed(1)} ${(headTop - 8).toFixed(1)},
                  ${(cx + headW * 1.15).toFixed(1)} ${(cy + 2).toFixed(1)}
                 L${(cx + headW * 1.05).toFixed(1)} ${(headTop + fadeDepth + 8).toFixed(1)}
                 Q${cx.toFixed(1)} ${(headTop + fadeDepth - 2).toFixed(1)}
                  ${(cx - headW * 1.05).toFixed(1)} ${(headTop + fadeDepth + 8).toFixed(1)}Z"
              fill="${dark}" />
        <path d="M${(cx - headW * 1.08).toFixed(1)} ${(headTop + fadeDepth + 3).toFixed(1)}
                 C${(cx - headW * 0.7).toFixed(1)} ${(headTop - 2).toFixed(1)},
                  ${(cx + headW * 0.7).toFixed(1)} ${(headTop - 2).toFixed(1)},
                  ${(cx + headW * 1.08).toFixed(1)} ${(headTop + fadeDepth + 3).toFixed(1)}
                 L${(cx + headW * 1.08).toFixed(1)} ${(headTop - 8).toFixed(1)}
                 L${(cx - headW * 1.08).toFixed(1)} ${(headTop - 8).toFixed(1)}Z"
              fill="${hair}" opacity="0.92" />
        ${ticks}
      </g>
    `;
  }

  function buildScallopedWavesSVG(style, cx, cy, headW, headTop, hair, dark, hi, volN, sweepN) {
    const isCurtain = style === 'textured-curtain-2a';
    const isFlow = style === 'swept-flow-2b';
    const crownH = (isCurtain ? 11 : 8) + volN * (isFlow ? 18 : 14);
    const shift = sweepN * (isFlow ? 10 : 5.5);

    const lobes = [-0.82, -0.5, -0.18, 0.16, 0.5, 0.82].map((pos, idx) => {
      const lx = cx + headW * pos + shift * (1 - Math.abs(pos) * 0.35);
      const waveOffset = Math.sin(idx * 1.45 + sweepN * 2.2) * 3.2;
      const ly = headTop + 4 + Math.abs(pos) * 9 + waveOffset;
      const rx = headW * (0.24 + (idx % 2) * 0.04);
      const ry = (6.5 + volN * 6.5) * (1 - Math.abs(pos) * 0.18);
      return `<ellipse cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${idx % 2 === 0 ? hair : dark}" opacity="${idx % 2 === 0 ? '0.96' : '0.72'}" />`;
    }).join('');

    const backCrownY = headTop - crownH;
    const midX = cx + shift * 0.6;
    const sideDrop = isCurtain ? cy - 2 : cy - 9;

    const highlights = [
      `M${(cx - headW * 0.62 + shift * 0.3).toFixed(1)} ${(headTop + 3).toFixed(1)} Q${(midX - 10).toFixed(1)} ${(headTop - crownH * 0.65).toFixed(1)} ${(cx - 4 + shift * 0.5).toFixed(1)} ${(headTop + 1).toFixed(1)}`,
      `M${(cx + 2 + shift * 0.5).toFixed(1)} ${(headTop + 2).toFixed(1)} Q${(midX + 14).toFixed(1)} ${(headTop - crownH * 0.72).toFixed(1)} ${(cx + headW * 0.64 + shift * 0.4).toFixed(1)} ${(headTop + 5).toFixed(1)}`
    ].map((d) => `<path d="${d}" stroke="${hi}" stroke-width="1.8" stroke-linecap="round" fill="none" opacity="0.45" />`).join('');

    return `
      <g id="hairWavy">
        <!-- Back volume tucked cleanly around crown & temples -->
        <path d="M${(cx - headW * 1.04).toFixed(1)} ${sideDrop.toFixed(1)}
                 C${(cx - headW * 1.12).toFixed(1)} ${(headTop - 4).toFixed(1)},
                  ${(midX - headW * 0.45).toFixed(1)} ${backCrownY.toFixed(1)},
                  ${(midX + headW * 0.1).toFixed(1)} ${(backCrownY - 2).toFixed(1)}
                 C${(midX + headW * 0.65).toFixed(1)} ${backCrownY.toFixed(1)},
                  ${(cx + headW * 1.12).toFixed(1)} ${(headTop - 4).toFixed(1)},
                  ${(cx + headW * 1.04).toFixed(1)} ${sideDrop.toFixed(1)}
                 L${(cx + headW * 0.88).toFixed(1)} ${(headTop + 12).toFixed(1)}
                 L${(cx - headW * 0.88).toFixed(1)} ${(headTop + 12).toFixed(1)}Z"
              fill="${dark}" />
        <!-- Scalloped S-wave lobes (never a solid helmet/visor) -->
        ${lobes}
        ${highlights}
      </g>
    `;
  }

  function renderHairSVG(av, cx, cy, headW, headTop, volN, sweepN) {
    if (volN <= 0.01) return '';
    const style = av.hairStyle || 'messy-wavy-2ab';
    const hair = esc(av.hairColor || '#1d1512');
    const dark = shiftHex(hair, -28);
    const hi = shiftHex(hair, 36);

    if (style === 'short-athletic') {
      return buildBuzzFadeSVG(cx, cy, headW, headTop, hair, dark, hi, volN);
    }
    if (style === 'classic-taper') {
      return buildScallopedWavesSVG('classic-taper', cx, cy, headW, headTop, hair, dark, hi, volN * 0.55, sweepN * 0.4);
    }
    return buildScallopedWavesSVG(style, cx, cy, headW, headTop, hair, dark, hi, volN, sweepN);
  }

  L.renderHeadshot = () => {
    const s = L.state || {};
    const av = s.avatar || {};
    const eq = s.equipped || {};

    const skin = esc(av.skinTone || '#c58a59');
    const skinHi = shiftHex(skin, 24);
    const skinDark = shiftHex(skin, -26);
    const hair = esc(av.hairColor || '#1d1512');

    const jaw = (clamp(Number(av.jawWidth) || 50, 0, 100) - 50) / 50;
    const chin = (clamp(Number(av.chinHeight) || 50, 0, 100) - 50) / 50;
    const eyeScale = 0.75 + (clamp(Number(av.eyeSize) || 50, 0, 100) / 100) * 0.55;
    const eyeGap = 14.5 + (clamp(Number(av.eyeSpacing) || 50, 0, 100) / 100) * 6.5;
    const eyeTilt = (clamp(Number(av.eyeTilt) || 50, 0, 100) - 50) / 50;
    const browW = 2.2 + (clamp(Number(av.browThick) || 50, 0, 100) / 100) * 2.4;
    const noseW = 5.2 + (clamp(Number(av.noseWidth) || 50, 0, 100) / 100) * 5;
    const noseL = 11 + (clamp(Number(av.noseLength) || 50, 0, 100) / 100) * 6.5;
    const mouthW = 14 + (clamp(Number(av.mouthWidth) || 50, 0, 100) / 100) * 9.5;
    const lipF = 1.8 + (clamp(Number(av.lipFull) || 50, 0, 100) / 100) * 2.6;

    const volN = clamp(Number(av.hairVolume) ?? 55, 0, 100) / 100;
    const sweepN = (clamp(Number(av.hairSweep) ?? 50, 0, 100) - 50) / 50;
    const facial = av.facialHair || 'none';

    const cx = 60;
    const cy = 64;
    const headW = 33 + jaw * 5.8;
    const headTop = cy - 38;
    const headBot = cy + 38 + chin * 6.5;

    const jItem = L.getItem ? L.getItem(eq.jersey) : { jersey: '#4b9cd3', trim: '#f8fafc' };
    const hbItem = L.getItem ? L.getItem(eq.headband) : { color: 'none' };

    const jerseyColor = esc(jItem?.jersey || '#4b9cd3');
    const hbColor = hbItem?.color && hbItem.color !== 'none' ? esc(hbItem.color) : null;

    const headPath = `M${cx} ${headTop}
      C${cx + headW * 1.04} ${headTop}, ${cx + headW * 1.05} ${cy + 8}, ${cx + headW * (0.72 + jaw * 0.2)} ${cy + 24}
      C${cx + headW * 0.42} ${headBot - 1.5}, ${cx + 7} ${headBot + 2}, ${cx} ${headBot + 2}
      C${cx - 7} ${headBot + 2}, ${cx - headW * 0.42} ${headBot - 1.5}, ${cx - headW * (0.72 + jaw * 0.2)} ${cy + 24}
      C${cx - headW * 1.05} ${cy + 8}, ${cx - headW * 1.04} ${headTop}, ${cx} ${headTop}Z`;

    let facialSVG = '';
    if (facial === 'stubble') {
      facialSVG = `<path d="M${cx - headW * 0.72} ${cy + 16} Q${cx} ${headBot + 3} ${cx + headW * 0.72} ${cy + 16} Z" fill="${hair}" opacity="0.25" />`;
    } else if (facial === 'short-beard') {
      facialSVG = `<path d="M${cx - headW * 0.82} ${cy + 12} Q${cx} ${headBot + 8} ${cx + headW * 0.82} ${cy + 12} L${cx + headW * 0.65} ${cy + 34} Q${cx} ${cy + 39} ${cx - headW * 0.65} ${cy + 34} Z" fill="${hair}" opacity="0.82" />`;
    } else if (facial === 'goatee') {
      facialSVG = `<ellipse cx="${cx}" cy="${cy + 29 + chin * 3}" rx="8.5" ry="10" fill="${hair}" opacity="0.82" />`;
    }

    return `
      <svg viewBox="0 0 120 120" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="hsSkin" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${skinHi}" />
            <stop offset="60%" stop-color="${skin}" />
            <stop offset="100%" stop-color="${skinDark}" />
          </linearGradient>
          <clipPath id="hsHeadClip">
            <path d="${headPath}" />
          </clipPath>
        </defs>
        <rect width="120" height="120" fill="#050c1d" />

        <!-- Torso / Jersey Base -->
        <path d="M${cx - 36} 120 L${cx - 24} 98 L${cx + 24} 98 L${cx + 36} 120 Z" fill="${jerseyColor}" />
        <path d="M${cx - 16} 98 Q${cx} 112 ${cx + 16} 98 Z" fill="${skinDark}" />
        <rect x="${cx - 9.5}" y="${cy + 22}" width="19" height="20" rx="6" fill="${skinDark}" />

        <!-- Ears -->
        <ellipse cx="${cx - headW}" cy="${cy + 3}" rx="5" ry="9.5" fill="${skinDark}" />
        <ellipse cx="${cx + headW}" cy="${cy + 3}" rx="5" ry="9.5" fill="${skinDark}" />

        <!-- Sculpted Head Silhouette -->
        <path d="${headPath}" fill="url(#hsSkin)" />

        ${facialSVG}

        <!-- Brows -->
        <path d="M${cx - eyeGap - 7} ${cy - 10 + eyeTilt * 2} Q${cx - eyeGap} ${cy - 14 - eyeTilt * 1.2} ${cx - eyeGap + 7} ${cy - 10 - eyeTilt}" stroke="${hair}" stroke-width="${browW.toFixed(1)}" stroke-linecap="round" fill="none" />
        <path d="M${cx + eyeGap - 7} ${cy - 10 - eyeTilt} Q${cx + eyeGap} ${cy - 14 - eyeTilt * 1.2} ${cx + eyeGap + 7} ${cy - 10 + eyeTilt * 2}" stroke="${hair}" stroke-width="${browW.toFixed(1)}" stroke-linecap="round" fill="none" />

        <!-- Eyes -->
        <ellipse cx="${cx - eyeGap}" cy="${cy - 2}" rx="${(6.2 * eyeScale).toFixed(1)}" ry="${(3.5 * eyeScale).toFixed(1)}" fill="#f8fafc" />
        <ellipse cx="${cx + eyeGap}" cy="${cy - 2}" rx="${(6.2 * eyeScale).toFixed(1)}" ry="${(3.5 * eyeScale).toFixed(1)}" fill="#f8fafc" />
        <circle cx="${cx - eyeGap}" cy="${cy - 2}" r="${(2.6 * eyeScale).toFixed(1)}" fill="#0f172a" />
        <circle cx="${cx + eyeGap}" cy="${cy - 2}" r="${(2.6 * eyeScale).toFixed(1)}" fill="#0f172a" />

        <!-- Nose -->
        <path d="M${cx} ${cy - 2} L${cx - noseW * 0.42} ${cy + noseL} Q${cx} ${cy + noseL + 2.5} ${cx + noseW * 0.42} ${cy + noseL}" stroke="${skinDark}" stroke-width="1.6" fill="none" stroke-linecap="round" />

        <!-- Lips -->
        <path d="M${cx - mouthW * 0.5} ${cy + 22 + chin * 1.5} Q${cx} ${cy + 23 + lipF + chin * 1.5} ${cx + mouthW * 0.5} ${cy + 22 + chin * 1.5}" stroke="${skinDark}" stroke-width="${lipF.toFixed(1)}" fill="none" stroke-linecap="round" />

        ${hbColor ? `<rect x="${cx - headW * 0.95}" y="${headTop + 14}" width="${(headW * 1.9).toFixed(1)}" height="6.5" rx="3" fill="${hbColor}" />` : ''}
        ${renderHairSVG(av, cx, cy, headW, headTop, volN, sweepN)}
      </svg>
    `;
  };
})();

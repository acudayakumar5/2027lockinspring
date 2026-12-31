(() => {
  const L = window.LockIn;
  if (!L) return;

  const clamp = L.clamp || ((n, a, b) => Math.max(a, Math.min(b, Number.isFinite(n) ? n : a)));
  const esc = L.esc || ((s) => String(s ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])));

  function shiftHex(hex, delta) {
    const c = String(hex || '#c58a59').replace('#', '').trim();
    const full = c.length === 3 ? c.split('').map((x) => x + x).join('') : c.padEnd(6, '0').slice(0, 6);
    const n = parseInt(full, 16);
    if (Number.isNaN(n)) return '#c58a59';
    const cl = (v) => Math.max(0, Math.min(255, Math.round(v + delta)));
    return `rgb(${cl(n >> 16)},${cl((n >> 8) & 255)},${cl(n & 255)})`;
  }

  function renderWavyHair(av, cx, cy, headW, headTop, volN, sweepN) {
    const style = av.hairStyle || 'messy-wavy-2ab';
    const hair = av.hairColor || '#1d1512';
    const hi = shiftHex(hair, 34);
    const dark = shiftHex(hair, -26);

    const lift = (10 + volN * 24).toFixed(1);
    const sweep = (sweepN * 14).toFixed(1);

    if (style === 'short-athletic') {
      return `
        <path d="M${(cx - headW * 0.96).toFixed(1)} ${(cy - 6).toFixed(1)}
                 Q${cx} ${(headTop - 4 - volN * 8).toFixed(1)} ${(cx + headW * 0.96).toFixed(1)} ${(cy - 6).toFixed(1)}
                 Q${cx} ${(headTop + 14).toFixed(1)} ${(cx - headW * 0.96).toFixed(1)} ${(cy - 6).toFixed(1)}Z"
              fill="${hair}" />
      `;
    }

    if (style === 'classic-taper') {
      return `
        <path d="M${(cx - headW * 1.02).toFixed(1)} ${(cy + 8).toFixed(1)}
                 C${(cx - headW * 1.05).toFixed(1)} ${(headTop - lift * 0.7).toFixed(1)},
                  ${(cx + headW * 1.05).toFixed(1)} ${(headTop - lift * 0.7).toFixed(1)},
                  ${(cx + headW * 1.02).toFixed(1)} ${(cy + 8).toFixed(1)}
                 Q${(cx + sweep * 0.4).toFixed(1)} ${(headTop + 10).toFixed(1)} ${(cx - headW * 1.02).toFixed(1)} ${(cy + 8).toFixed(1)}Z"
              fill="${hair}" />
      `;
    }

    // True S-wave layers (back shadow + main wave + soft ribbon highlights)
    const curtainOffset = style === 'textured-curtain-2a' ? 10 : 0;
    const flowShift = style === 'swept-flow-2b' ? sweep * 0.7 : sweep * 0.35;

    return `
      <g>
        <!-- Back wave silhouette -->
        <path d="M${(cx - headW * 1.16).toFixed(1)} ${(cy + 20).toFixed(1)}
                 C${(cx - headW * 1.24).toFixed(1)} ${(headTop - lift * 0.9).toFixed(1)},
                  ${(cx - 18 + flowShift).toFixed(1)} ${(headTop - lift * 1.35).toFixed(1)},
                  ${(cx + 8 + flowShift).toFixed(1)} ${(headTop - lift * 1.25).toFixed(1)}
                 C${(cx + headW * 1.22).toFixed(1)} ${(headTop - lift * 0.85).toFixed(1)},
                  ${(cx + headW * 1.16).toFixed(1)} ${(cy + 20).toFixed(1)},
                  ${(cx + headW * 0.92).toFixed(1)} ${(cy + 8).toFixed(1)}
                 L${(cx - headW * 0.92).toFixed(1)} ${(cy + 8).toFixed(1)}Z"
              fill="${dark}" />

        <!-- Main wavy crown & fringe -->
        <path d="M${(cx - headW * 1.12).toFixed(1)} ${(cy + 14).toFixed(1)}
                 C${(cx - headW * 1.15).toFixed(1)} ${(headTop - lift * 0.75).toFixed(1)},
                  ${(cx - headW * 0.45 + flowShift * 0.5).toFixed(1)} ${(headTop - lift * 1.2).toFixed(1)},
                  ${(cx + flowShift * 0.6).toFixed(1)} ${(headTop - lift * 0.95).toFixed(1)}
                 C${(cx + headW * 0.55 + flowShift).toFixed(1)} ${(headTop - lift * 1.25).toFixed(1)},
                  ${(cx + headW * 1.16).toFixed(1)} ${(headTop - lift * 0.7).toFixed(1)},
                  ${(cx + headW * 1.1).toFixed(1)} ${(cy + 14).toFixed(1)}
                 Q${(cx + headW * 0.55 + sweep * 0.3).toFixed(1)} ${(headTop + 14 + curtainOffset).toFixed(1)},
                  ${(cx + sweep * 0.25).toFixed(1)} ${(headTop + 25 + curtainOffset).toFixed(1)}
                 Q${(cx - headW * 0.52).toFixed(1)} ${(headTop + 14 + curtainOffset).toFixed(1)},
                  ${(cx - headW * 1.12).toFixed(1)} ${(cy + 14).toFixed(1)}Z"
              fill="${hair}" />

        <!-- S-wave sheen ribbons -->
        <path d="M${(cx - 26).toFixed(1)} ${(headTop + 4).toFixed(1)}
                 Q${(cx - 10 + flowShift * 0.5).toFixed(1)} ${(headTop - lift * 0.65).toFixed(1)},
                  ${(cx + 8 + flowShift).toFixed(1)} ${(headTop - lift * 0.35).toFixed(1)}"
              stroke="${hi}" stroke-width="2.2" stroke-linecap="round" fill="none" opacity="0.55" />
        <path d="M${(cx + 4).toFixed(1)} ${(headTop + 8).toFixed(1)}
                 Q${(cx + 20 + flowShift * 0.7).toFixed(1)} ${(headTop - lift * 0.58).toFixed(1)},
                  ${(cx + 32 + flowShift).toFixed(1)} ${(headTop - lift * 0.22).toFixed(1)}"
              stroke="${hi}" stroke-width="1.8" stroke-linecap="round" fill="none" opacity="0.4" />
      </g>
    `;
  }

  L.renderHeadshot = () => {
    const s = L.state || {};
    const av = s.avatar || {};
    const eq = s.equipped || {};

    const skin = esc(av.skinTone || '#c58a59');
    const skinHi = shiftHex(skin, 22);
    const skinDark = shiftHex(skin, -28);
    const hair = esc(av.hairColor || '#1d1512');

    const jaw = (clamp(Number(av.jawWidth) || 50, 0, 100) - 50) / 50;
    const chin = (clamp(Number(av.chinHeight) || 50, 0, 100) - 50) / 50;
    const eyeScale = 0.75 + (clamp(Number(av.eyeSize) || 50, 0, 100) / 100) * 0.55;
    const eyeGap = 14 + (clamp(Number(av.eyeSpacing) || 50, 0, 100) / 100) * 7;
    const eyeTilt = (clamp(Number(av.eyeTilt) || 50, 0, 100) - 50) / 50;
    const browW = 2 + (clamp(Number(av.browThick) || 50, 0, 100) / 100) * 2.8;
    const noseW = 5 + (clamp(Number(av.noseWidth) || 50, 0, 100) / 100) * 5;
    const noseL = 11 + (clamp(Number(av.noseLength) || 50, 0, 100) / 100) * 7;
    const mouthW = 14 + (clamp(Number(av.mouthWidth) || 50, 0, 100) / 100) * 10;
    const lipF = 1.8 + (clamp(Number(av.lipFull) || 50, 0, 100) / 100) * 2.8;

    const volN = clamp(Number(av.hairVolume) || 55, 0, 100) / 100;
    const sweepN = (clamp(Number(av.hairSweep) || 50, 0, 100) - 50) / 50;
    const facial = av.facialHair || 'none';

    const cx = 60;
    const cy = 66;
    const headW = 33 + jaw * 6.5;
    const headTop = cy - 42;
    const headBot = cy + 40 + chin * 7;

    const jerseyColor = eq.jersey === 'unc-away' ? '#e2e8f0' : '#4b9cd3';
    const hbColor = eq.headband && eq.headband !== 'none' ? '#38bdf8' : '';

    let facialSVG = '';
    if (facial === 'stubble') {
      facialSVG = `<path d="M${cx - headW * 0.72} ${cy + 14} Q${cx} ${headBot + 4} ${cx + headW * 0.72} ${cy + 14} Z" fill="${hair}" opacity="0.25" />`;
    } else if (facial === 'short-beard') {
      facialSVG = `<path d="M${cx - headW * 0.82} ${cy + 10} Q${cx} ${headBot + 9} ${cx + headW * 0.82} ${cy + 10} L${cx + headW * 0.65} ${cy + 34} Q${cx} ${cy + 40} ${cx - headW * 0.65} ${cy + 34} Z" fill="${hair}" opacity="0.82" />`;
    } else if (facial === 'goatee') {
      facialSVG = `<ellipse cx="${cx}" cy="${cy + 31 + chin * 3}" rx="9.5" ry="11" fill="${hair}" opacity="0.82" />`;
    }

    return `
      <svg viewBox="0 0 120 120" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="hsSkin" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${skinHi}" />
            <stop offset="60%" stop-color="${skin}" />
            <stop offset="100%" stop-color="${skinDark}" />
          </linearGradient>
        </defs>
        <rect width="120" height="120" fill="#050c1d" />
        <ellipse cx="${cx}" cy="116" rx="44" ry="14" fill="${jerseyColor}" opacity="0.9" />
        <rect x="${cx - 10}" y="${cy + 26}" width="20" height="22" rx="7" fill="${skinDark}" />

        <!-- Ears -->
        <ellipse cx="${cx - headW}" cy="${cy + 3}" rx="5.5" ry="10.5" fill="${skinDark}" />
        <ellipse cx="${cx + headW}" cy="${cy + 3}" rx="5.5" ry="10.5" fill="${skinDark}" />

        <!-- Sculpted Head -->
        <path d="M${cx} ${headTop}
                 C${cx + headW * 1.05} ${headTop}, ${cx + headW * 1.06} ${cy + 8}, ${cx + headW * (0.72 + jaw * 0.2)} ${cy + 26}
                 C${cx + headW * 0.42} ${headBot - 2}, ${cx + 8} ${headBot + 3}, ${cx} ${headBot + 3}
                 C${cx - 8} ${headBot + 3}, ${cx - headW * 0.42} ${headBot - 2}, ${cx - headW * (0.72 + jaw * 0.2)} ${cy + 26}
                 C${cx - headW * 1.06} ${cy + 8}, ${cx - headW * 1.05} ${headTop}, ${cx} ${headTop}Z"
              fill="url(#hsSkin)" />

        ${facialSVG}

        <!-- Brows -->
        <path d="M${cx - eyeGap - 8} ${cy - 10 + eyeTilt * 2.5} Q${cx - eyeGap} ${cy - 14 - eyeTilt * 1.5} ${cx - eyeGap + 8} ${cy - 10 - eyeTilt}" stroke="${hair}" stroke-width="${browW.toFixed(1)}" stroke-linecap="round" fill="none" />
        <path d="M${cx + eyeGap - 8} ${cy - 10 - eyeTilt} Q${cx + eyeGap} ${cy - 14 - eyeTilt * 1.5} ${cx + eyeGap + 8} ${cy - 10 + eyeTilt * 2.5}" stroke="${hair}" stroke-width="${browW.toFixed(1)}" stroke-linecap="round" fill="none" />

        <!-- Eyes -->
        <ellipse cx="${cx - eyeGap}" cy="${cy - 2}" rx="${(6.6 * eyeScale).toFixed(1)}" ry="${(3.8 * eyeScale).toFixed(1)}" fill="#f8fafc" />
        <ellipse cx="${cx + eyeGap}" cy="${cy - 2}" rx="${(6.6 * eyeScale).toFixed(1)}" ry="${(3.8 * eyeScale).toFixed(1)}" fill="#f8fafc" />
        <circle cx="${cx - eyeGap}" cy="${cy - 2}" r="${(2.8 * eyeScale).toFixed(1)}" fill="#0f172a" />
        <circle cx="${cx + eyeGap}" cy="${cy - 2}" r="${(2.8 * eyeScale).toFixed(1)}" fill="#0f172a" />

        <!-- Nose & Mouth -->
        <path d="M${cx} ${cy - 2} L${cx - noseW * 0.45} ${cy + noseL} Q${cx} ${cy + noseL + 3} ${cx + noseW * 0.45} ${cy + noseL}" stroke="${skinDark}" stroke-width="1.6" fill="none" stroke-linecap="round" />
        <path d="M${cx - mouthW * 0.5} ${cy + 23 + chin * 1.5} Q${cx} ${cy + 24 + lipF + chin * 1.5} ${cx + mouthW * 0.5} ${cy + 23 + chin * 1.5}" stroke="${skinDark}" stroke-width="${lipF.toFixed(1)}" fill="none" stroke-linecap="round" />

        ${hbColor ? `<rect x="${cx - headW * 0.96}" y="${headTop + 14}" width="${(headW * 1.92).toFixed(1)}" height="7" rx="3.5" fill="${hbColor}" />` : ''}
        ${renderWavyHair(av, cx, cy, headW, headTop, volN, sweepN)}
      </svg>
    `;
  };
})();

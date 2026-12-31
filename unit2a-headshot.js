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

  function renderWavyHairSVG(av, cx, cy, headW, headTop, volN, sweepN) {
    const style = av.hairStyle || 'messy-wavy-2ab';
    const hair = esc(av.hairColor || '#1d1512');
    const hi = shiftHex(hair, 34);
    const dark = shiftHex(hair, -26);

    const lift = 12 + volN * 26;
    const sweep = sweepN * 16;
    const flowX = style === 'swept-flow-2b' ? sweep * 0.7 : sweep * 0.35;

    if (style === 'short-athletic') {
      return `
        <g id="hairLayer">
          <path d="M${(cx - headW * 1.02).toFixed(1)} ${(cy - 4).toFixed(1)}
                   C${(cx - headW * 1.04).toFixed(1)} ${(headTop - 2).toFixed(1)},
                    ${(cx + headW * 1.04).toFixed(1)} ${(headTop - 2).toFixed(1)},
                    ${(cx + headW * 1.02).toFixed(1)} ${(cy - 4).toFixed(1)}
                   C${(cx + headW * 0.95).toFixed(1)} ${(headTop + 14).toFixed(1)},
                    ${(cx + headW * 0.5).toFixed(1)} ${(headTop + 10).toFixed(1)},
                    ${cx.toFixed(1)} ${(headTop + 11).toFixed(1)}
                   C${(cx - headW * 0.5).toFixed(1)} ${(headTop + 10).toFixed(1)},
                    ${(cx - headW * 0.95).toFixed(1)} ${(headTop + 14).toFixed(1)},
                    ${(cx - headW * 1.02).toFixed(1)} ${(cy - 4).toFixed(1)}Z"
                fill="${dark}" />
          <path d="M${(cx - headW * 0.95).toFixed(1)} ${(headTop + 13).toFixed(1)}
                   C${(cx - headW * 0.45).toFixed(1)} ${(headTop + 6).toFixed(1)},
                    ${(cx + headW * 0.45).toFixed(1)} ${(headTop + 6).toFixed(1)},
                    ${(cx + headW * 0.95).toFixed(1)} ${(headTop + 13).toFixed(1)}
                   C${(cx + headW * 0.85).toFixed(1)} ${(headTop - 3).toFixed(1)},
                    ${(cx - headW * 0.85).toFixed(1)} ${(headTop - 3).toFixed(1)},
                    ${(cx - headW * 0.95).toFixed(1)} ${(headTop + 13).toFixed(1)}Z"
                fill="${hair}" />
        </g>
      `;
    }

    if (style === 'classic-taper') {
      return `
        <g id="hairLayer">
          <path d="M${(cx - headW * 1.05).toFixed(1)} ${(cy + 6).toFixed(1)}
                   C${(cx - headW * 1.12).toFixed(1)} ${(headTop - lift * 0.6).toFixed(1)},
                    ${(cx + headW * 1.12).toFixed(1)} ${(headTop - lift * 0.6).toFixed(1)},
                    ${(cx + headW * 1.05).toFixed(1)} ${(cy + 6).toFixed(1)}
                   C${(cx + headW * 0.82).toFixed(1)} ${(headTop + 14).toFixed(1)},
                    ${cx.toFixed(1)} ${(headTop + 10).toFixed(1)},
                    ${(cx - headW * 0.82).toFixed(1)} ${(headTop + 14).toFixed(1)}Z"
                fill="${dark}" />
          <path d="M${(cx - headW * 0.92).toFixed(1)} ${(headTop + 14).toFixed(1)}
                   C${(cx - headW * 0.5).toFixed(1)} ${(headTop - lift * 0.6).toFixed(1)},
                    ${(cx + headW * 0.5).toFixed(1)} ${(headTop - lift * 0.6).toFixed(1)},
                    ${(cx + headW * 0.92).toFixed(1)} ${(headTop + 14).toFixed(1)}Z"
                fill="${hair}" />
        </g>
      `;
    }

    // High-Detail Wavy / Flowing Hair (S-Wave layers with volumetric crown)
    const wavePartX = cx + flowX;
    return `
      <g id="hairLayer">
        <!-- Back Volume / Shadow -->
        <path d="M${(cx - headW * 1.14).toFixed(1)} ${(cy + 16).toFixed(1)}
                 C${(cx - headW * 1.25).toFixed(1)} ${(headTop - lift * 0.75).toFixed(1)},
                  ${(wavePartX - 18).toFixed(1)} ${(headTop - lift * 1.35).toFixed(1)},
                  ${(wavePartX + 18).toFixed(1)} ${(headTop - lift * 1.25).toFixed(1)}
                 C${(cx + headW * 1.22).toFixed(1)} ${(headTop - lift * 0.75).toFixed(1)},
                  ${(cx + headW * 1.14).toFixed(1)} ${(cy + 16).toFixed(1)},
                  ${(cx + headW * 0.85).toFixed(1)} ${(headTop + 18).toFixed(1)}
                 L${(cx - headW * 0.85).toFixed(1)} ${(headTop + 18).toFixed(1)}Z"
              fill="${dark}" />

        <!-- Front Wavy Tufts -->
        <path d="M${(cx - headW * 1.08).toFixed(1)} ${(cy + 12).toFixed(1)}
                 C${(cx - headW * 1.12).toFixed(1)} ${(headTop - lift * 0.65).toFixed(1)},
                  ${(wavePartX - 14).toFixed(1)} ${(headTop - lift * 1.2).toFixed(1)},
                  ${(wavePartX + 14).toFixed(1)} ${(headTop - lift * 1.15).toFixed(1)}
                 C${(cx + headW * 1.12).toFixed(1)} ${(headTop - lift * 0.65).toFixed(1)},
                  ${(cx + headW * 1.08).toFixed(1)} ${(cy + 12).toFixed(1)},
                  ${(cx + headW * 0.75).toFixed(1)} ${(headTop + 16).toFixed(1)}
                 C${(wavePartX + 6).toFixed(1)} ${(headTop + 8).toFixed(1)},
                  ${(wavePartX - 8).toFixed(1)} ${(headTop + 9).toFixed(1)},
                  ${(cx - headW * 0.75).toFixed(1)} ${(headTop + 16).toFixed(1)}Z"
              fill="${hair}" />

        <!-- Layered S-Wave Highlights -->
        <path d="M${(cx - headW * 0.6).toFixed(1)} ${(headTop + 2).toFixed(1)}
                 C${(cx - 14).toFixed(1)} ${(headTop - lift * 0.75).toFixed(1)},
                  ${(wavePartX + 6).toFixed(1)} ${(headTop - lift * 0.75).toFixed(1)},
                  ${(cx + headW * 0.5).toFixed(1)} ${(headTop + 1).toFixed(1)}"
              stroke="${hi}" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.48" />
        <path d="M${(cx - 18).toFixed(1)} ${(headTop - lift * 0.4).toFixed(1)}
                 Q${(wavePartX).toFixed(1)} ${(headTop - lift * 0.8).toFixed(1)}
                  ${(cx + 14).toFixed(1)} ${(headTop - lift * 0.35).toFixed(1)}"
              stroke="${hi}" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="0.35" />
      </g>
    `;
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

    const volN = clamp(Number(av.hairVolume) || 55, 0, 100) / 100;
    const sweepN = (clamp(Number(av.hairSweep) || 50, 0, 100) - 50) / 50;
    const facial = av.facialHair || 'none';

    const cx = 60;
    const cy = 64;
    const headW = 33 + jaw * 5.8;
    const headTop = cy - 38;
    const headBot = cy + 38 + chin * 6.5;

    const jItem = L.getItem ? L.getItem(eq.jersey) : { jersey: '#4b9cd3', trim: '#f8fafc' };
    const hbItem = L.getItem ? L.getItem(eq.headband) : { color: 'none' };

    const jerseyColor = jItem?.jersey || '#4b9cd3';
    const hbColor = hbItem?.color && hbItem.color !== 'none' ? hbItem.color : null;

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
        <path d="M${cx} ${headTop}
                 C${cx + headW * 1.04} ${headTop}, ${cx + headW * 1.05} ${cy + 8}, ${cx + headW * (0.72 + jaw * 0.2)} ${cy + 24}
                 C${cx + headW * 0.42} ${headBot - 1.5}, ${cx + 7} ${headBot + 2}, ${cx} ${headBot + 2}
                 C${cx - 7} ${headBot + 2}, ${cx - headW * 0.42} ${headBot - 1.5}, ${cx - headW * (0.72 + jaw * 0.2)} ${cy + 24}
                 C${cx - headW * 1.05} ${cy + 8}, ${cx - headW * 1.04} ${headTop}, ${cx} ${headTop}Z"
              fill="url(#hsSkin)" />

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
        ${renderWavyHairSVG(av, cx, cy, headW, headTop, volN, sweepN)}
      </svg>
    `;
  };
})();

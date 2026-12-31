(() => {
  const L = window.LockIn;
  if (!L) return;

  const SKIN_SWATCHES = ['#f6d7c0', '#e7bc9c', '#d5a179', '#c58a59', '#a56c42', '#824f2d', '#5c351e'];
  const HAIR_SWATCHES = ['#0f0f12', '#1d1512', '#332218', '#573722', '#7d522f', '#a47746'];

  let subTab = 'face';
  let viewMode = 'full'; // 'full' | 'closeup'
  let pointer = { x: 0, y: 0 };

  function ensureStyles() {
    if (document.getElementById('unit2b-studio-styles')) return;
    const style = document.createElement('style');
    style.id = 'unit2b-studio-styles';
    style.textContent = `
      .locker-grid { display: grid; grid-template-columns: 405px minmax(0, 1fr); gap: 14px; align-items: start; }
      .studio-stage {
        background:
          radial-gradient(ellipse 85% 45% at 50% 8%, rgba(56, 189, 248, 0.24), transparent 70%),
          radial-gradient(ellipse 75% 24% at 50% 96%, rgba(56, 189, 248, 0.28), transparent 75%),
          linear-gradient(180deg, #0b1733 0%, #060d1f 68%, #030712 100%);
        border: 1px solid var(--border);
        border-radius: 14px;
        padding: 12px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
      }
      .studio-viewport {
        width: 100%;
        height: 465px;
        border-radius: 12px;
        overflow: hidden;
        position: relative;
        border: 1px solid rgba(56, 189, 248, 0.28);
        background: #040917;
        cursor: crosshair;
      }
      .studio-viewport canvas.main-canvas { width: 100%; height: 100%; display: block; }
      .corner-pip {
        position: absolute;
        top: 10px;
        right: 10px;
        width: 92px;
        height: 92px;
        border-radius: 12px;
        overflow: hidden;
        background: #050c1d;
        border: 1.5px solid rgba(56, 189, 248, 0.78);
        box-shadow: 0 0 22px rgba(56, 189, 248, 0.25);
        pointer-events: none;
      }
      .corner-pip-mount { width: 100%; height: 100%; }
      .corner-pip-label {
        position: absolute;
        bottom: 0; left: 0; right: 0;
        text-align: center;
        font-size: 8.5px; font-weight: 900; letter-spacing: 0.09em;
        color: #bae6fd; background: rgba(2, 6, 23, 0.85); padding: 2px 0;
      }
      .hud-top-left { position: absolute; top: 10px; left: 10px; display: flex; gap: 6px; z-index: 2; }
      .hud-chip {
        font-size: 10px; font-weight: 800; color: #bae6fd;
        background: rgba(2, 6, 23, 0.82); border: 1px solid rgba(56, 189, 248, 0.35);
        border-radius: 7px; padding: 4px 8px;
      }
      .hud-toggle { cursor: pointer; }
      .hud-toggle:hover { background: rgba(56, 189, 248, 0.24); border-color: #38bdf8; color: #fff; }
      .hud-bottom {
        position: absolute; bottom: 9px; left: 50%; transform: translateX(-50%);
        background: rgba(5, 9, 20, 0.86); border: 1px solid rgba(148, 163, 184, 0.28);
        border-radius: 999px; padding: 3px 11px; font-size: 10.5px; font-weight: 700;
        color: var(--muted); pointer-events: none; white-space: nowrap;
      }
      .hud-error {
        position: absolute; inset: 54px 14px auto 14px; z-index: 3;
        background: rgba(127, 29, 29, 0.92); border: 1px solid rgba(248, 113, 113, 0.7);
        color: #fecaca; border-radius: 9px; padding: 8px 10px; font-size: 11px; font-weight: 700;
        display: none;
      }
      .studio-bar { width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; }
      .subtabs { display: flex; gap: 6px; flex-wrap: wrap; }
      .subtab {
        background: var(--bg-elev); border: 1px solid var(--border); border-radius: 8px;
        padding: 6px 11px; font-size: 11.5px; font-weight: 800; color: var(--muted); cursor: pointer;
      }
      .subtab.active { background: rgba(56, 189, 248, 0.2); border-color: var(--accent-2); color: #fff; }
      .vitals-strip { width: 100%; display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
      .vital-box { background: rgba(5, 9, 20, 0.78); border: 1px solid var(--border); border-radius: 9px; padding: 8px; text-align: center; }
      @media (max-width: 1080px) { .locker-grid { grid-template-columns: 1fr; } }
    `;
    document.head.appendChild(style);
  }

  function drawCanvasSafely(canvas, s, errorEl) {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(120, canvas.clientWidth || 381);
    const h = Math.max(180, canvas.clientHeight || 465);

    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    try {
      if (L.BodyJersey?.drawFullBody) {
        L.BodyJersey.drawFullBody(ctx, w, h, s, {
          lookX: pointer.x,
          lookY: pointer.y,
          closeup: viewMode === 'closeup'
        });
      } else {
        ctx.fillStyle = '#071126';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '700 13px sans-serif';
        ctx.fillText('BodyJersey module not loaded', 18, 36);
      }
      if (errorEl) {
        errorEl.style.display = 'none';
        errorEl.textContent = '';
      }
    } catch (err) {
      console.error('Studio render error:', err);
      if (errorEl) {
        errorEl.style.display = 'block';
        errorEl.textContent = `Render guard caught: ${err?.message || err}`;
      }
    } finally {
      ctx.restore();
    }
  }

  function syncHeadshots(s) {
    if (typeof L.renderHeadshot !== 'function') return;
    const markup = L.renderHeadshot();
    const sidebar = document.getElementById('sidebarHeadshot');
    if (sidebar) sidebar.innerHTML = markup;
    const pip = document.getElementById('cornerPipMount');
    if (pip) pip.innerHTML = markup;
  }

  L.renderLocker = (container) => {
    ensureStyles();
    const s = L.state;
    const av = s.avatar;
    const vit = L.computeVitals ? L.computeVitals() : { frame: 'Balanced Two-Way', strength: 60, speed: 60, vertical: 60 };
    const hasStore = typeof L.renderStoreHTML === 'function';

    container.innerHTML = `
      <div class="locker-grid">
        <div class="studio-stage">
          <div class="studio-bar">
            <span class="muted" style="font-weight:800;">UNIT 2B · HD 2D STUDIO</span>
            <span class="vc-tag mono">${L.esc(vit.frame)}</span>
          </div>
          <div class="studio-viewport" id="studioViewport">
            <div class="hud-top-left">
              <span class="hud-chip mono" id="hudMetrics">${L.esc(L.fmtHeight(av.heightIn))} · ${av.weightLbs} LB</span>
              <button type="button" class="hud-chip hud-toggle mono" id="toggleCamMode">${viewMode === 'full' ? 'FACE CAM' : 'FULL BODY'}</button>
            </div>
            <div class="corner-pip">
              <div class="corner-pip-mount" id="cornerPipMount"></div>
              <div class="corner-pip-label">LIVE CAM</div>
            </div>
            <div class="hud-error" id="studioError"></div>
            <canvas class="main-canvas" id="mainCanvas"></canvas>
            <div class="hud-bottom">Move cursor to track eyes · Toggle Face Cam for detail</div>
          </div>
          <div class="vitals-strip">
            <div class="vital-box"><div class="muted">STR</div><div class="mono" style="font-weight:900;font-size:16px;" id="vStr">${vit.strength}</div></div>
            <div class="vital-box"><div class="muted">SPD</div><div class="mono" style="font-weight:900;font-size:16px;" id="vSpd">${vit.speed}</div></div>
            <div class="vital-box"><div class="muted">VERT</div><div class="mono" style="font-weight:900;font-size:16px;color:var(--accent-2);" id="vVert">${vit.vertical}</div></div>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:12px;">
          <div class="subtabs">
            <button type="button" class="subtab ${subTab === 'vitals' ? 'active' : ''}" data-lt="vitals">2A · Vitals</button>
            <button type="button" class="subtab ${subTab === 'face' ? 'active' : ''}" data-lt="face">2B · Face Sculpt</button>
            <button type="button" class="subtab ${subTab === 'hair' ? 'active' : ''}" data-lt="hair">2B · Hair &amp; Skin</button>
            ${hasStore ? `<button type="button" class="subtab ${subTab === 'store' ? 'active' : ''}" data-lt="store">2C · VC Store (${Number(s.vc || 0).toLocaleString()} VC)</button>` : ''}
          </div>
          <div id="lockerSubBody"></div>
        </div>
      </div>
    `;

    const vp = document.getElementById('studioViewport');
    const canvas = document.getElementById('mainCanvas');
    const errorEl = document.getElementById('studioError');

    const redraw = () => {
      drawCanvasSafely(canvas, s, errorEl);
      syncHeadshots(s);
    };

    vp.onmousemove = (e) => {
      const r = vp.getBoundingClientRect();
      pointer.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2));
      pointer.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2));
      drawCanvasSafely(canvas, s, errorEl);
    };
    vp.onmouseleave = () => {
      pointer.x = 0;
      pointer.y = 0;
      drawCanvasSafely(canvas, s, errorEl);
    };

    document.getElementById('toggleCamMode').onclick = () => {
      viewMode = viewMode === 'full' ? 'closeup' : 'full';
      document.getElementById('toggleCamMode').textContent = viewMode === 'full' ? 'FACE CAM' : 'FULL BODY';
      drawCanvasSafely(canvas, s, errorEl);
    };

    const sync = () => {
      const v = L.computeVitals ? L.computeVitals() : vit;
      document.getElementById('vStr').textContent = v.strength;
      document.getElementById('vSpd').textContent = v.speed;
      document.getElementById('vVert').textContent = v.vertical;
      document.getElementById('vcDisplay').textContent = `${Number(s.vc || 0).toLocaleString()} VC`;
      const metrics = document.getElementById('hudMetrics');
      if (metrics) metrics.textContent = `${L.fmtHeight(av.heightIn)} · ${av.weightLbs} LB`;
      document.getElementById('archetypeDisplay').textContent = `${L.computeOVR()} OVR · ${v.frame}`;
      redraw();
      L.save();
    };

    const drawSub = () => {
      container.querySelectorAll('[data-lt]').forEach((b) => b.classList.toggle('active', b.dataset.lt === subTab));
      const body = document.getElementById('lockerSubBody');
      if (subTab === 'vitals') {
        body.innerHTML = `
          <div class="grid-2" style="margin-bottom:10px;">
            <div class="field"><label>Player Name</label><input class="input" id="pName" value="${L.esc(s.player.name)}" /></div>
            <div class="field"><label>Jersey #</label><input class="input mono" id="pJersey" maxlength="3" value="${L.esc(s.player.jersey)}" /></div>
          </div>
          <div style="display:flex;flex-direction:column;gap:11px;">
            <div class="field"><label>Height <span class="mono" id="lHt">${L.fmtHeight(av.heightIn)}</span></label><input class="range" type="range" min="62" max="84" id="rHt" value="${av.heightIn}" /></div>
            <div class="field"><label>Weight <span class="mono" id="lWt">${av.weightLbs} lbs</span></label><input class="range" type="range" min="120" max="260" id="rWt" value="${av.weightLbs}" /></div>
            <div class="field"><label>Body Fat <span class="mono" id="lBf">${av.bodyFat}%</span></label><input class="range" type="range" min="6" max="30" id="rBf" value="${av.bodyFat}" /></div>
          </div>
        `;
        document.getElementById('pName').oninput = (e) => { s.player.name = e.target.value || 'MYPLAYER'; L.save(); };
        document.getElementById('pJersey').oninput = (e) => { s.player.jersey = e.target.value.slice(0, 3); sync(); };
        document.getElementById('rHt').oninput = (e) => { av.heightIn = Number(e.target.value); document.getElementById('lHt').textContent = L.fmtHeight(av.heightIn); sync(); };
        document.getElementById('rWt').oninput = (e) => { av.weightLbs = Number(e.target.value); document.getElementById('lWt').textContent = `${av.weightLbs} lbs`; sync(); };
        document.getElementById('rBf').oninput = (e) => { av.bodyFat = Number(e.target.value); document.getElementById('lBf').textContent = `${av.bodyFat}%`; sync(); };
      } else if (subTab === 'face') {
        const list = [
          ['jawWidth', 'Jaw Width'], ['chinHeight', 'Chin Height'], ['eyeSize', 'Eye Size'], ['eyeSpacing', 'Eye Spacing'],
          ['eyeTilt', 'Eye Tilt'], ['browThick', 'Brow Thickness'], ['noseWidth', 'Nose Width'], ['noseLength', 'Nose Length'],
          ['mouthWidth', 'Mouth Width'], ['lipFull', 'Lip Fullness']
        ];
        body.innerHTML = `<div class="grid-2">${list.map(([k, lbl]) => `
          <div class="field"><label>${lbl} <span class="mono" id="fl_${k}">${av[k]}</span></label><input class="range" type="range" min="0" max="100" data-face="${k}" value="${av[k]}" /></div>`).join('')}</div>`;
        body.querySelectorAll('[data-face]').forEach((el) => {
          el.oninput = () => {
            av[el.dataset.face] = Number(el.value);
            document.getElementById(`fl_${el.dataset.face}`).textContent = av[el.dataset.face];
            sync();
          };
        });
      } else if (subTab === 'hair') {
        body.innerHTML = `
          <div class="grid-2" style="margin-bottom:10px;">
            <div class="field"><label>Hair Style</label><select class="select" id="aHairStyle">
              <option value="messy-wavy-2ab" ${av.hairStyle === 'messy-wavy-2ab' ? 'selected' : ''}>Messy Wavy (2A/2B)</option>
              <option value="swept-flow-2b" ${av.hairStyle === 'swept-flow-2b' ? 'selected' : ''}>Swept Flow (2B)</option>
              <option value="textured-curtain-2a" ${av.hairStyle === 'textured-curtain-2a' ? 'selected' : ''}>Textured Curtain (2A)</option>
              <option value="classic-taper" ${av.hairStyle === 'classic-taper' ? 'selected' : ''}>Classic Taper</option>
              <option value="short-athletic" ${av.hairStyle === 'short-athletic' ? 'selected' : ''}>Short Athletic</option>
            </select></div>
            <div class="field"><label>Facial Hair</label><select class="select" id="aFacial">
              <option value="none" ${av.facialHair === 'none' ? 'selected' : ''}>Clean</option>
              <option value="stubble" ${av.facialHair === 'stubble' ? 'selected' : ''}>Stubble</option>
              <option value="short-beard" ${av.facialHair === 'short-beard' ? 'selected' : ''}>Short Beard</option>
              <option value="goatee" ${av.facialHair === 'goatee' ? 'selected' : ''}>Goatee</option>
            </select></div>
          </div>
          <div class="grid-2" style="margin-bottom:10px;">
            <div class="field"><label>Hair Volume <span class="mono" id="lVol">${av.hairVolume}%</span></label><input class="range" type="range" min="0" max="100" id="rVol" value="${av.hairVolume}" /></div>
            <div class="field"><label>Wave Sweep <span class="mono" id="lSwp">${av.hairSweep}%</span></label><input class="range" type="range" min="0" max="100" id="rSwp" value="${av.hairSweep}" /></div>
          </div>
          <div class="grid-2">
            <div class="field"><label>Skin Tone</label><div class="swatches">${SKIN_SWATCHES.map((c) => `<button type="button" class="swatch ${av.skinTone === c ? 'active' : ''}" data-skin="${c}" style="background:${c};"></button>`).join('')}</div></div>
            <div class="field"><label>Hair Color</label><div class="swatches">${HAIR_SWATCHES.map((c) => `<button type="button" class="swatch ${av.hairColor === c ? 'active' : ''}" data-hair="${c}" style="background:${c};"></button>`).join('')}</div></div>
          </div>
        `;
        document.getElementById('aHairStyle').onchange = (e) => { av.hairStyle = e.target.value; sync(); };
        document.getElementById('aFacial').onchange = (e) => { av.facialHair = e.target.value; sync(); };
        document.getElementById('rVol').oninput = (e) => { av.hairVolume = Number(e.target.value); document.getElementById('lVol').textContent = `${av.hairVolume}%`; sync(); };
        document.getElementById('rSwp').oninput = (e) => { av.hairSweep = Number(e.target.value); document.getElementById('lSwp').textContent = `${av.hairSweep}%`; sync(); };
        body.querySelectorAll('[data-skin]').forEach((b) => b.onclick = () => { av.skinTone = b.dataset.skin; drawSub(); sync(); });
        body.querySelectorAll('[data-hair]').forEach((b) => b.onclick = () => { av.hairColor = b.dataset.hair; drawSub(); sync(); });
      } else if (hasStore) {
        body.innerHTML = L.renderStoreHTML();
        L.bindStoreButtons(body, () => { drawSub(); sync(); });
      }
    };

    container.querySelectorAll('[data-lt]').forEach((b) => b.onclick = () => { subTab = b.dataset.lt; drawSub(); });
    drawSub();
    redraw();
  };
})();

(() => {
  const L = window.LockIn;
  if (!L || !L.state) return;

  const esc = L.esc || ((s) => String(s ?? '').replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m])));

  const todayKey = () => new Date().toISOString().slice(0, 10);

  const DEFAULT_DAILY = [
    { id: 'coursework', label: 'UNC + CPCC Coursework (2.5h)', pillar: 'Scholarship', vc: 150 },
    { id: 'finance', label: 'Finance Study Block', pillar: 'Scholarship', vc: 100 },
    { id: 'quant', label: 'Quant Math Block', pillar: 'Scholarship', vc: 100 },
    { id: 'reading', label: 'Reading (~30m)', pillar: 'Character', vc: 75 },
    { id: 'prayer', label: 'Daily Prayer', pillar: 'Character', vc: 75 },
    { id: 'sleep', label: '7h Sleep Guard', pillar: 'Physical Vigor', vc: 75 },
    { id: 'meals', label: 'Meals & Hygiene Baseline', pillar: 'Physical Vigor', vc: 50 }
  ];

  const DEFAULT_WEEKLY = [
    { id: 'gym', label: 'Gym Sessions', target: 4, count: 0 },
    { id: 'im', label: 'IM Sports / Reps', target: 3, count: 0 },
    { id: 'oh', label: 'Office Hours Check-Ins', target: 4, count: 0 },
    { id: 'clubs', label: 'Finance Clubs / Prep', target: 3, count: 0 },
    { id: 'nonprofit', label: 'Nonprofit / Impact Blocks', target: 2, count: 0 },
    { id: 'weekend_art', label: 'Weekend Art Anchor', target: 1, count: 0 },
    { id: 'weekend_write', label: 'Weekend Writing Anchor', target: 1, count: 0 },
    { id: 'plyos', label: 'Weekend Plyometrics', target: 1, count: 0 }
  ];

  const DEFAULT_COURSES = [
    { code: 'MATH 381', credits: 3.0, pct: 95, tr: false },
    { code: 'STOR 155', credits: 3.0, pct: 94, tr: false },
    { code: 'BUSI 100', credits: 3.0, pct: 94, tr: false },
    { code: 'PLCY 110', credits: 3.0, pct: 93, tr: false },
    { code: 'ENGL 89', credits: 3.0, pct: 94, tr: false },
    { code: 'IDST 101', credits: 1.0, pct: 96, tr: false },
    { code: 'IDST 111L', credits: 0.5, pct: 95, tr: false },
    { code: 'CPCC ENG 111', credits: 3.0, pct: 95, tr: true },
    { code: 'CPCC CSC 151', credits: 3.0, pct: 95, tr: true }
  ];

  function pctToPoints(pct) {
    const n = Number(pct);
    if (!Number.isFinite(n)) return null;
    if (n >= 93) return { pts: 4.0, letter: 'A' };
    if (n >= 90) return { pts: 3.7, letter: 'A-' };
    if (n >= 87) return { pts: 3.3, letter: 'B+' };
    if (n >= 83) return { pts: 3.0, letter: 'B' };
    if (n >= 80) return { pts: 2.7, letter: 'B-' };
    if (n >= 77) return { pts: 2.3, letter: 'C+' };
    if (n >= 73) return { pts: 2.0, letter: 'C' };
    if (n >= 70) return { pts: 1.7, letter: 'C-' };
    if (n >= 60) return { pts: 1.0, letter: 'D' };
    return { pts: 0.0, letter: 'F' };
  }

  function ensureCadence(s) {
    const d = todayKey();
    if (!s.cadence || typeof s.cadence !== 'object') s.cadence = {};
    if (s.cadence.day !== d) {
      s.cadence.day = d;
      s.cadence.dailyDone = {};
    }
    if (!s.cadence.dailyDone) s.cadence.dailyDone = {};
    if (!Array.isArray(s.cadence.weekly) || !s.cadence.weekly.length) {
      s.cadence.weekly = DEFAULT_WEEKLY.map((x) => ({ ...x }));
    }
    if (!Array.isArray(s.courses) || !s.courses.length) {
      s.courses = DEFAULT_COURSES.map((x) => ({ ...x }));
    }
    s.vc = Math.max(0, Number(s.vc) || 0);
  }

  function computeUncGpa(courses) {
    const graded = (courses || []).filter((c) => !c.tr && Number(c.credits) > 0);
    const totalCr = graded.reduce((acc, c) => acc + Number(c.credits), 0);
    const weighted = graded.reduce((acc, c) => acc + pctToPoints(c.pct).pts * Number(c.credits), 0);
    return {
      gpa: totalCr ? (weighted / totalCr).toFixed(2) : 'N/A',
      uncCredits: totalCr
    };
  }

  function persistAndRender() {
    if (typeof L.save === 'function') L.save();
    if (typeof L.render === 'function') L.render();
    mountSidebarGpa();
  }

  function mountSidebarGpa() {
    const s = L.state;
    ensureCadence(s);
    const { gpa, uncCredits } = computeUncGpa(s.courses);
    const sidebar = document.querySelector('.sidebar, aside, [data-sidebar]') || document.body;
    let card = document.getElementById('lockin-gpa-card');
    if (!card) {
      card = document.createElement('div');
      card.id = 'lockin-gpa-card';
      card.style.cssText = 'margin-top:12px;padding:12px;border:1px solid rgba(148,163,184,0.25);border-radius:12px;background:rgba(15,23,42,0.75);';
      sidebar.appendChild(card);
    }
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:baseline;">
        <span style="font-size:11px;font-weight:800;letter-spacing:.06em;color:#94a3b8;text-transform:uppercase;">UNC GPA (TR Excluded)</span>
        <span style="font-size:11px;color:#7dd3fc;font-weight:700;">${uncCredits} cr</span>
      </div>
      <div style="font-size:24px;font-weight:900;color:#fff;margin-top:4px;">${esc(gpa)}</div>
      <div style="margin-top:8px;display:flex;flex-direction:column;gap:4px;font-size:11.5px;">
        ${s.courses.map((c) => {
          const g = pctToPoints(c.pct);
          return `<div style="display:flex;justify-content:space-between;color:${c.tr ? '#94a3b8' : '#e2e8f0'};">
            <span>${esc(c.code)}</span>
            <span>${c.tr ? 'TR' : `${g.letter} (${Number(c.pct)}%)`}</span>
          </div>`;
        }).join('')}
      </div>
    `;
  }

  function renderTodayTab(container) {
    const s = L.state;
    ensureCadence(s);
    const doneMap = s.cadence.dailyDone;
    const doneCount = DEFAULT_DAILY.filter((item) => doneMap[item.id]).length;

    container.innerHTML = `
      <div style="display:grid;gap:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:12px 14px;border:1px solid rgba(148,163,184,0.25);border-radius:12px;background:rgba(15,23,42,0.7);">
          <div>
            <div style="font-size:12px;color:#94a3b8;font-weight:700;">TODAY · ${esc(s.cadence.day)}</div>
            <div style="font-size:18px;font-weight:800;color:#fff;">Daily Non-Negotiables (${doneCount}/${DEFAULT_DAILY.length})</div>
          </div>
          <div style="font-size:13px;color:#7dd3fc;font-weight:800;">Balance: ${Number(s.vc).toLocaleString()} VC</div>
        </div>

        <div style="display:grid;gap:8px;">
          ${DEFAULT_DAILY.map((item) => {
            const checked = Boolean(doneMap[item.id]);
            return `
              <button type="button" data-daily-id="${item.id}" style="display:flex;justify-content:space-between;align-items:center;padding:11px 13px;border-radius:10px;border:1px solid ${checked ? 'rgba(52,211,153,0.5)' : 'rgba(148,163,184,0.22)'};background:${checked ? 'rgba(16,185,129,0.14)' : 'rgba(9,15,30,0.7)'};color:#fff;cursor:pointer;text-align:left;">
                <span><strong>${checked ? '[x]' : '[ ]'}</strong> ${esc(item.label)} <span style="color:#94a3b8;font-size:12px;">· ${esc(item.pillar)}</span></span>
                <span style="color:#fcd34d;font-weight:800;font-size:12px;">+${item.vc} VC</span>
              </button>
            `;
          }).join('')}
        </div>

        <div style="padding:12px 14px;border:1px solid rgba(148,163,184,0.25);border-radius:12px;background:rgba(15,23,42,0.7);">
          <div style="font-size:14px;font-weight:800;color:#fff;margin-bottom:10px;">Weekly & Weekend Cadence</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px;">
            ${s.cadence.weekly.map((w) => `
              <div style="padding:10px;border:1px solid rgba(148,163,184,0.2);border-radius:10px;background:rgba(5,9,20,0.7);">
                <div style="font-size:12.5px;font-weight:700;color:#e2e8f0;">${esc(w.label)}</div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;">
                  <span style="font-size:12px;color:#7dd3fc;font-weight:800;">${w.count} / ${w.target}</span>
                  <div style="display:flex;gap:6px;">
                    <button type="button" data-wk-dec="${esc(w.id)}" style="padding:3px 8px;border-radius:6px;border:1px solid rgba(148,163,184,0.3);background:transparent;color:#fff;cursor:pointer;">-</button>
                    <button type="button" data-wk-inc="${esc(w.id)}" style="padding:3px 8px;border-radius:6px;border:1px solid rgba(56,189,248,0.5);background:rgba(56,189,248,0.2);color:#fff;cursor:pointer;">+</button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-daily-id]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.dailyId;
        const spec = DEFAULT_DAILY.find((x) => x.id === id);
        if (!spec) return;
        if (doneMap[id]) {
          delete doneMap[id];
          s.vc = Math.max(0, s.vc - spec.vc);
        } else {
          doneMap[id] = true;
          s.vc += spec.vc;
        }
        persistAndRender();
      };
    });

    container.querySelectorAll('[data-wk-inc]').forEach((btn) => {
      btn.onclick = () => {
        const row = s.cadence.weekly.find((x) => x.id === btn.dataset.wkInc);
        if (row) row.count += 1;
        persistAndRender();
      };
    });

    container.querySelectorAll('[data-wk-dec]').forEach((btn) => {
      btn.onclick = () => {
        const row = s.cadence.weekly.find((x) => x.id === btn.dataset.wkDec);
        if (row) row.count = Math.max(0, row.count - 1);
        persistAndRender();
      };
    });
  }

  const origRender = L.render;
  L.render = function patchedRender(...args) {
    if (typeof origRender === 'function') origRender.apply(this, args);
    mountSidebarGpa();
    const activeTab = document.querySelector('[data-tab].active, .tab-btn.active, [aria-selected="true"]');
    const label = (activeTab?.dataset?.tab || activeTab?.textContent || '').toLowerCase();
    const host = document.querySelector('#tab-today, #todayView, [data-panel="today"], #mainView');
    if (host && (label.includes('today') || host.textContent.includes('Today module ready'))) {
      renderTodayTab(host);
    }
  };

  mountSidebarGpa();
})();

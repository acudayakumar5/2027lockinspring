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

  let gpaEditMode = false;

  function pctToPoints(pct) {
    const n = Number(pct);
    if (!Number.isFinite(n)) return { pts: 0, letter: 'F' };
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

  function ensureState() {
    const s = L.state;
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

  function saveAll() {
    if (typeof L.save === 'function') L.save();
    try {
      const vcEl = document.querySelector('.vc-val, #vcBalance, #vcVal');
      if (vcEl) vcEl.textContent = `${Number(L.state.vc).toLocaleString()} VC`;
    } catch (_) {}
  }

  function findTodayPlaceholder() {
    const candidates = Array.from(document.querySelectorAll('div, section, main, article, p'));
    return candidates.find((el) => {
      if (el.children.length > 2) return false;
      const t = (el.textContent || '').trim();
      return t === 'Today module ready for next unit.' || t.includes('Today module ready for next unit.');
    }) || null;
  }

  function mountSidebarGpa() {
    ensureState();
    const s = L.state;
    const { gpa, uncCredits } = computeUncGpa(s.courses);
    const sidebar = document.querySelector('.sidebar, aside, [data-sidebar]') || document.body;

    let card = document.getElementById('lockin-gpa-card');
    if (!card) {
      card = document.createElement('div');
      card.id = 'lockin-gpa-card';
      card.style.cssText = 'margin-top:12px;padding:12px;border:1px solid rgba(148,163,184,0.25);border-radius:12px;background:rgba(15,23,42,0.85);color:#e2e8f0;';
      sidebar.appendChild(card);
    }

    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
        <span style="font-size:10.5px;font-weight:800;letter-spacing:.06em;color:#94a3b8;text-transform:uppercase;">UNC GPA (TR Excl.)</span>
        <button type="button" id="gpaToggleEdit" style="font-size:10.5px;font-weight:800;padding:2px 8px;border-radius:6px;border:1px solid rgba(56,189,248,0.45);background:rgba(56,189,248,0.16);color:#7dd3fc;cursor:pointer;">
          ${gpaEditMode ? 'Done' : 'Edit'}
        </button>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:4px;">
        <div style="font-size:24px;font-weight:900;color:#fff;">${esc(gpa)}</div>
        <span style="font-size:11px;color:#7dd3fc;font-weight:700;">${uncCredits} cr</span>
      </div>

      ${!gpaEditMode ? `
        <div style="margin-top:8px;display:flex;flex-direction:column;gap:4px;font-size:11.5px;">
          ${s.courses.map((c) => {
            const g = pctToPoints(c.pct);
            return `<div style="display:flex;justify-content:space-between;color:${c.tr ? '#94a3b8' : '#e2e8f0'};">
              <span>${esc(c.code)}</span>
              <span>${c.tr ? 'TR' : `${g.letter} (${Number(c.pct)}%)`}</span>
            </div>`;
          }).join('')}
        </div>
      ` : `
        <div style="margin-top:10px;display:flex;flex-direction:column;gap:6px;">
          ${s.courses.map((c, idx) => `
            <div style="display:grid;grid-template-columns:1fr 52px 44px auto;gap:4px;align-items:center;">
              <input data-c-code="${idx}" value="${esc(c.code)}" style="min-width:0;padding:4px 5px;border-radius:6px;border:1px solid rgba(148,163,184,0.3);background:#020617;color:#fff;font-size:11px;" />
              <input data-c-pct="${idx}" type="number" min="0" max="100" value="${Number(c.pct)}" style="width:100%;padding:4px;border-radius:6px;border:1px solid rgba(148,163,184,0.3);background:#020617;color:#fff;font-size:11px;" />
              <button type="button" data-c-tr="${idx}" title="Toggle TR" style="padding:4px 0;border-radius:6px;border:1px solid rgba(148,163,184,0.3);background:${c.tr ? 'rgba(245,158,11,0.22)' : 'rgba(15,23,42,0.8)'};color:${c.tr ? '#fcd34d' : '#94a3b8'};font-size:10px;font-weight:800;cursor:pointer;">${c.tr ? 'TR' : 'UNC'}</button>
              <button type="button" data-c-del="${idx}" title="Remove" style="padding:4px 6px;border-radius:6px;border:1px solid rgba(239,68,68,0.4);background:rgba(239,68,68,0.12);color:#fca5a5;font-size:10px;cursor:pointer;">x</button>
            </div>
          `).join('')}
          <button type="button" id="gpaAddCourse" style="margin-top:4px;padding:5px;border-radius:6px;border:1px dashed rgba(56,189,248,0.5);background:transparent;color:#7dd3fc;font-size:11px;font-weight:700;cursor:pointer;">+ Add Course</button>
        </div>
      `}
    `;

    card.querySelector('#gpaToggleEdit').onclick = () => {
      gpaEditMode = !gpaEditMode;
      mountSidebarGpa();
    };

    card.querySelectorAll('[data-c-code]').forEach((inp) => {
      inp.oninput = (e) => {
        s.courses[Number(inp.dataset.cCode)].code = e.target.value;
        saveAll();
      };
    });

    card.querySelectorAll('[data-c-pct]').forEach((inp) => {
      inp.onchange = (e) => {
        const val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
        s.courses[Number(inp.dataset.cPct)].pct = val;
        saveAll();
        mountSidebarGpa();
      };
    });

    card.querySelectorAll('[data-c-tr]').forEach((btn) => {
      btn.onclick = () => {
        const row = s.courses[Number(btn.dataset.cTr)];
        row.tr = !row.tr;
        saveAll();
        mountSidebarGpa();
      };
    });

    card.querySelectorAll('[data-c-del]').forEach((btn) => {
      btn.onclick = () => {
        s.courses.splice(Number(btn.dataset.cDel), 1);
        saveAll();
        mountSidebarGpa();
      };
    });

    const addBtn = card.querySelector('#gpaAddCourse');
    if (addBtn) {
      addBtn.onclick = () => {
        s.courses.push({ code: 'NEW 101', credits: 3.0, pct: 95, tr: false });
        saveAll();
        mountSidebarGpa();
      };
    }
  }

  function renderTodayInto(container) {
    ensureState();
    const s = L.state;
    const doneMap = s.cadence.dailyDone;
    const doneCount = DEFAULT_DAILY.filter((item) => doneMap[item.id]).length;

    container.dataset.unit4Mounted = '1';
    container.innerHTML = `
      <div style="display:grid;gap:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:12px 14px;border:1px solid rgba(148,163,184,0.25);border-radius:12px;background:rgba(15,23,42,0.75);">
          <div>
            <div style="font-size:11.5px;color:#94a3b8;font-weight:700;">TODAY · ${esc(s.cadence.day)}</div>
            <div style="font-size:18px;font-weight:800;color:#fff;">Daily Non-Negotiables (${doneCount}/${DEFAULT_DAILY.length})</div>
          </div>
          <div style="font-size:13px;color:#7dd3fc;font-weight:800;">Balance: ${Number(s.vc).toLocaleString()} VC</div>
        </div>

        <div style="display:grid;gap:8px;">
          ${DEFAULT_DAILY.map((item) => {
            const checked = Boolean(doneMap[item.id]);
            return `
              <button type="button" data-daily-id="${item.id}" style="display:flex;justify-content:space-between;align-items:center;padding:11px 13px;border-radius:10px;border:1px solid ${checked ? 'rgba(52,211,153,0.5)' : 'rgba(148,163,184,0.22)'};background:${checked ? 'rgba(16,185,129,0.14)' : 'rgba(9,15,30,0.75)'};color:#fff;cursor:pointer;text-align:left;width:100%;">
                <span><strong>${checked ? '[x]' : '[ ]'}</strong> ${esc(item.label)} <span style="color:#94a3b8;font-size:12px;">· ${esc(item.pillar)}</span></span>
                <span style="color:#fcd34d;font-weight:800;font-size:12px;">+${item.vc} VC</span>
              </button>
            `;
          }).join('')}
        </div>

        <div style="padding:12px 14px;border:1px solid rgba(148,163,184,0.25);border-radius:12px;background:rgba(15,23,42,0.75);">
          <div style="font-size:14px;font-weight:800;color:#fff;margin-bottom:10px;">Weekly & Weekend Cadence</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(215px,1fr));gap:8px;">
            ${s.cadence.weekly.map((w) => `
              <div style="padding:10px;border:1px solid rgba(148,163,184,0.2);border-radius:10px;background:rgba(5,9,20,0.75);">
                <div style="font-size:12.5px;font-weight:700;color:#e2e8f0;">${esc(w.label)}</div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;">
                  <span style="font-size:12px;color:#7dd3fc;font-weight:800;">${w.count} / ${w.target}</span>
                  <div style="display:flex;gap:6px;">
                    <button type="button" data-wk-dec="${esc(w.id)}" style="padding:3px 9px;border-radius:6px;border:1px solid rgba(148,163,184,0.3);background:transparent;color:#fff;cursor:pointer;">-</button>
                    <button type="button" data-wk-inc="${esc(w.id)}" style="padding:3px 9px;border-radius:6px;border:1px solid rgba(56,189,248,0.5);background:rgba(56,189,248,0.2);color:#fff;cursor:pointer;">+</button>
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
        saveAll();
        renderTodayInto(container);
      };
    });

    container.querySelectorAll('[data-wk-inc]').forEach((btn) => {
      btn.onclick = () => {
        const row = s.cadence.weekly.find((x) => x.id === btn.dataset.wkInc);
        if (row) row.count += 1;
        saveAll();
        renderTodayInto(container);
      };
    });

    container.querySelectorAll('[data-wk-dec]').forEach((btn) => {
      btn.onclick = () => {
        const row = s.cadence.weekly.find((x) => x.id === btn.dataset.wkDec);
        if (row) row.count = Math.max(0, row.count - 1);
        saveAll();
        renderTodayInto(container);
      };
    });
  }

  function syncUI() {
    mountSidebarGpa();
    const target = findTodayPlaceholder();
    if (target) renderTodayInto(target);
  }

  const origRender = L.render;
  if (typeof origRender === 'function') {
    L.render = function patchedRender(...args) {
      origRender.apply(this, args);
      syncUI();
    };
  }

  document.addEventListener('click', () => setTimeout(syncUI, 0));
  syncUI();
})();

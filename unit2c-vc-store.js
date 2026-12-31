(() => {
  const L = window.LockIn;
  if (!L) return;

  const clamp = L.clamp || ((n, a, b) => Math.max(a, Math.min(b, Number.isFinite(n) ? n : a)));
  const esc = L.esc || ((s) => String(s ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])));

  const STORE_CATALOG = [
    // Jerseys
    { id: 'unc-home', slot: 'jersey', tier: 'Base', name: 'Carolina Blue Home', cost: 0, jersey: '#4b9cd3', trim: '#f8fafc' },
    { id: 'unc-away', slot: 'jersey', tier: 'Pro', name: 'White Away Kit', cost: 450, jersey: '#e2e8f0', trim: '#4b9cd3' },
    { id: 'midnight', slot: 'jersey', tier: 'Elite', name: 'Midnight Studio Kit', cost: 850, jersey: '#0f172a', trim: '#38bdf8' },
    { id: 'obsidian-gold', slot: 'jersey', tier: 'Sig', name: 'Obsidian & Gold Finals', cost: 1400, jersey: '#111318', trim: '#f59e0b' },
    { id: 'crimson-volt', slot: 'jersey', tier: 'Sig', name: 'Crimson Volt Alternate', cost: 1650, jersey: '#991b1b', trim: '#a3e635' },

    // Shorts
    { id: 'shorts-unc', slot: 'shorts', tier: 'Base', name: 'Tar Heel Navy Shorts', cost: 0, shorts: '#1e3a5f', trim: '#f8fafc' },
    { id: 'shorts-white', slot: 'shorts', tier: 'Pro', name: 'Crisp Court Shorts', cost: 350, shorts: '#cbd5e1', trim: '#4b9cd3' },
    { id: 'shorts-stealth', slot: 'shorts', tier: 'Elite', name: 'Stealth Carbon Shorts', cost: 700, shorts: '#090d1a', trim: '#38bdf8' },
    { id: 'shorts-gold', slot: 'shorts', tier: 'Sig', name: 'Champ Trim Shorts', cost: 1150, shorts: '#18181b', trim: '#fbbf24' },

    // Shoes
    { id: 'kicks-unc', slot: 'shoes', tier: 'Base', name: '2K Low — Ice Blue', cost: 0, shoe: '#4b9cd3', sole: '#f8fafc' },
    { id: 'kicks-panda', slot: 'shoes', tier: 'Pro', name: 'Court High — Mono', cost: 500, shoe: '#0f172a', sole: '#f8fafc' },
    { id: 'kicks-cyan', slot: 'shoes', tier: 'Elite', name: 'Hyperion — Cyan Pulse', cost: 950, shoe: '#0284c7', sole: '#67e8f9' },
    { id: 'kicks-inferno', slot: 'shoes', tier: 'Sig', name: 'Apex — Solar Flare', cost: 1500, shoe: '#ea580c', sole: '#fde047' },

    // Shooting Sleeve
    { id: 'sleeve-none', slot: 'sleeve', tier: 'Base', name: 'No Sleeve', cost: 0, sleeve: 'none' },
    { id: 'sleeve-black', slot: 'sleeve', tier: 'Pro', name: 'Compression Sleeve — Onyx', cost: 300, sleeve: '#0f172a' },
    { id: 'sleeve-cyan', slot: 'sleeve', tier: 'Elite', name: 'Compression Sleeve — Volt Cyan', cost: 650, sleeve: '#38bdf8' },

    // Headbands
    { id: 'none', slot: 'headband', tier: 'Base', name: 'No Headband', cost: 0, color: 'none' },
    { id: 'cyber-band', slot: 'headband', tier: 'Pro', name: 'Cyber Cyan Headband', cost: 350, color: '#38bdf8' },
    { id: 'gold-band', slot: 'headband', tier: 'Elite', name: 'Championship Gold Band', cost: 800, color: '#f59e0b' },

    // Pedestal Aura
    { id: 'aura-cyan', slot: 'aura', tier: 'Base', name: 'Studio Cyan Ring', cost: 0, aura: '#38bdf8' },
    { id: 'aura-violet', slot: 'aura', tier: 'Elite', name: 'Hyper Violet Ring', cost: 900, aura: '#a855f7' },
    { id: 'aura-gold', slot: 'aura', tier: 'Sig', name: 'MVP Gold Ring', cost: 1800, aura: '#eab308' },

    // Consumable / Attribute Boosts
    { id: 'boost-ovr-1', slot: 'boost', tier: 'Pro', name: 'Film Room Boost (+1 OVR Cap)', cost: 600, repeatable: true, bonus: 1 },
    { id: 'boost-ovr-3', slot: 'boost', tier: 'Sig', name: 'Lock-In Camp Pack (+3 OVR Cap)', cost: 1500, repeatable: true, bonus: 3 }
  ];

  const SLOTS = ['all', 'jersey', 'shorts', 'shoes', 'sleeve', 'headband', 'aura', 'boost'];

  let activeSlot = 'all';
  let queryText = '';

  function ensureState(s) {
    s.vc = Math.max(0, Number(s.vc) || 0);
    s.equipped = {
      jersey: 'unc-home',
      shorts: 'shorts-unc',
      shoes: 'kicks-unc',
      sleeve: 'sleeve-none',
      headband: 'none',
      aura: 'aura-cyan',
      ...(s.equipped || {})
    };
    s.boosts = Math.max(0, Number(s.boosts) || 0);
    if (!Array.isArray(s.ownedItems)) {
      s.ownedItems = ['unc-home', 'shorts-unc', 'kicks-unc', 'sleeve-none', 'none', 'aura-cyan'];
    }
    Object.values(s.equipped).forEach((id) => {
      if (id && !s.ownedItems.includes(id)) s.ownedItems.push(id);
    });
  }

  function ensureStyles() {
    if (document.getElementById('unit2c-store-styles')) return;
    const style = document.createElement('style');
    style.id = 'unit2c-store-styles';
    style.textContent = `
      .store-wrap { display: flex; flex-direction: column; gap: 12px; }
      .store-toolbar { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; }
      .store-cats { display: flex; gap: 5px; flex-wrap: wrap; }
      .store-cat {
        background: var(--bg-elev); border: 1px solid var(--border); color: var(--muted);
        border-radius: 999px; padding: 4px 10px; font-size: 10.5px; font-weight: 800;
        text-transform: uppercase; cursor: pointer;
      }
      .store-cat.active { background: rgba(56, 189, 248, 0.22); border-color: var(--accent-2); color: #fff; }
      .store-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(195px, 1fr)); gap: 10px; }
      .store-card {
        background: linear-gradient(180deg, rgba(15,23,42,0.95), rgba(6,12,26,0.98));
        border: 1px solid var(--border); border-radius: 12px; padding: 11px;
        display: flex; flex-direction: column; gap: 8px;
      }
      .store-card.equipped { border-color: var(--accent-2); box-shadow: 0 0 0 1px rgba(56,189,248,0.4); }
      .store-swatch { height: 12px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.16); }
      .store-top { display: flex; justify-content: space-between; align-items: center; gap: 6px; }
      .tier-pill { font-size: 9.5px; font-weight: 900; padding: 2px 7px; border-radius: 999px; background: rgba(148,163,184,0.15); color: #cbd5e1; }
      .tier-pill.Elite { background: rgba(56,189,248,0.2); color: #7dd3fc; }
      .tier-pill.Sig { background: rgba(245,158,11,0.22); color: #fcd34d; }
      .store-btn {
        width: 100%; border-radius: 8px; padding: 7px 9px; font-size: 11.5px; font-weight: 800; cursor: pointer;
        background: rgba(56,189,248,0.18); border: 1px solid rgba(56,189,248,0.5); color: #fff;
      }
      .store-btn:disabled { opacity: 0.42; cursor: not-allowed; }
      .store-btn.equipped-btn { background: rgba(16,185,129,0.2); border-color: rgba(52,211,153,0.6); color: #a7f3d0; }
      .store-toast { font-size: 11.5px; color: #7dd3fc; min-height: 16px; font-weight: 700; }
    `;
    document.head.appendChild(style);
  }

  L.getItem = (id) => STORE_CATALOG.find((i) => i.id === id) || STORE_CATALOG[0];
  L.getStoreCatalog = () => STORE_CATALOG.slice();

  L.renderStoreHTML = () => {
    ensureStyles();
    const s = L.state || {};
    ensureState(s);

    const filtered = STORE_CATALOG.filter((item) => {
      const slotOk = activeSlot === 'all' || item.slot === activeSlot;
      const q = queryText.trim().toLowerCase();
      const qOk = !q || item.name.toLowerCase().includes(q) || item.slot.toLowerCase().includes(q);
      return slotOk && qOk;
    });

    return `
      <div class="store-wrap">
        <div class="store-toolbar">
          <div class="store-cats">
            ${SLOTS.map((slot) => `<button type="button" class="store-cat ${activeSlot === slot ? 'active' : ''}" data-slot="${slot}">${slot}</button>`).join('')}
          </div>
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
            <input class="input" id="storeSearch" placeholder="Search gear..." value="${esc(queryText)}" style="width:145px;padding:5px 8px;font-size:11.5px;" />
            <button type="button" class="btn" id="grantVc1k" style="padding:5px 9px;font-size:11px;">+1,000 VC</button>
          </div>
        </div>
        <div class="muted" style="font-weight:800;">
          BALANCE: <span class="mono" style="color:#fff;">${s.vc.toLocaleString()} VC</span> ·
          OWNED: <span class="mono" style="color:#7dd3fc;">${s.ownedItems.length}/${STORE_CATALOG.filter((x) => !x.repeatable).length}</span> ·
          BOOSTS: <span class="mono" style="color:#fcd34d;">+${s.boosts} OVR</span>
        </div>
        <div class="store-grid">
          ${filtered.map((item) => {
            const isRepeatable = Boolean(item.repeatable);
            const owned = !isRepeatable && s.ownedItems.includes(item.id);
            const equipped = !isRepeatable && s.equipped[item.slot] === item.id;
            const canAfford = s.vc >= item.cost;
            const swatch = item.jersey || item.shorts || item.shoe || (item.sleeve && item.sleeve !== 'none' ? item.sleeve : null) || (item.color && item.color !== 'none' ? item.color : null) || item.aura || '#f59e0b';
            const label = equipped ? 'Equipped' : owned ? 'Equip' : isRepeatable ? `Buy Boost · ${item.cost} VC` : `Buy · ${item.cost} VC`;
            return `
              <div class="store-card ${equipped ? 'equipped' : ''}">
                <div class="store-swatch" style="background:${esc(swatch)};"></div>
                <div style="font-weight:800;font-size:13px;">${esc(item.name)}</div>
                <div class="store-top">
                  <span class="muted mono" style="text-transform:uppercase;">${esc(item.slot)}</span>
                  <span class="tier-pill ${esc(item.tier)}">${esc(item.tier)}</span>
                </div>
                <button type="button" class="store-btn ${equipped ? 'equipped-btn' : ''}" data-store-id="${esc(item.id)}" ${(!owned && !equipped && !canAfford) ? 'disabled' : ''}>${label}</button>
              </div>
            `;
          }).join('')}
        </div>
        <div class="store-toast" id="storeToast"></div>
      </div>
    `;
  };

  L.bindStoreButtons = (body, onChange) => {
    const s = L.state || {};
    ensureState(s);
    const toast = body.querySelector('#storeToast');

    const grant = body.querySelector('#grantVc1k');
    if (grant) {
      grant.onclick = () => {
        s.vc = clamp(s.vc + 1000, 0, 9999999);
        if (toast) toast.textContent = 'Added +1,000 VC.';
        if (typeof onChange === 'function') onChange();
      };
    }

    const search = body.querySelector('#storeSearch');
    if (search) {
      search.oninput = (e) => {
        queryText = e.target.value || '';
        if (typeof onChange === 'function') onChange();
      };
    }

    body.querySelectorAll('[data-slot]').forEach((btn) => {
      btn.onclick = () => {
        activeSlot = btn.dataset.slot;
        if (typeof onChange === 'function') onChange();
      };
    });

    body.querySelectorAll('[data-store-id]').forEach((btn) => {
      btn.onclick = () => {
        const item = L.getItem(btn.dataset.storeId);
        if (!item) return;

        if (item.repeatable) {
          if (s.vc < item.cost) {
            if (toast) toast.textContent = `Need ${item.cost - s.vc} more VC.`;
            return;
          }
          s.vc -= item.cost;
          s.boosts = clamp((s.boosts || 0) + (item.bonus || 1), 0, 20);
          if (toast) toast.textContent = `Applied ${item.name}!`;
          if (typeof onChange === 'function') onChange();
          return;
        }

        const owned = s.ownedItems.includes(item.id);
        if (!owned) {
          if (s.vc < item.cost) {
            if (toast) toast.textContent = `Need ${item.cost - s.vc} more VC.`;
            return;
          }
          s.vc -= item.cost;
          s.ownedItems.push(item.id);
          if (toast) toast.textContent = `Unlocked & equipped ${item.name}.`;
        } else if (toast) {
          toast.textContent = `Equipped ${item.name}.`;
        }

        s.equipped[item.slot] = item.id;
        if (typeof onChange === 'function') onChange();
      };
    });
  };
})();

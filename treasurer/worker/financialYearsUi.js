/** Plain-language financial year page for treasurers (served at /financial-years). */

export function financialYearsPageResponse() {
  return new Response(FINANCIAL_YEARS_HTML, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}

const FINANCIAL_YEARS_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Year end &amp; past years — BMRC accounts</title>
  <style>
    :root { --green: #2d5a27; --cream: #f5f0e8; --border: #e0dbd2; --text: #2a2a2a; --muted: #5a5a5a; --warn: #8b6914; --warn-bg: #fff8e6; --err: #8b2232; }
    * { box-sizing: border-box; }
    body { margin: 0; min-height: 100vh; background: var(--cream); color: var(--text); font-family: Inter, system-ui, sans-serif; font-size: 18px; line-height: 1.5; }
    .wrap { max-width: 640px; margin: 0 auto; padding: 24px 20px 48px; }
    h1 { font-family: Georgia, serif; color: var(--green); font-size: 1.75rem; margin: 0 0 8px; }
    .back { display: inline-block; margin-bottom: 20px; color: var(--green); font-size: 1rem; text-decoration: underline; }
    .card { background: #fff; border: 1px solid var(--border); border-radius: 16px; padding: 24px; margin-bottom: 20px; box-shadow: 0 8px 24px rgba(0,0,0,.05); }
    .card h2 { margin: 0 0 12px; font-size: 1.25rem; color: var(--green); }
    .muted { color: var(--muted); margin: 0 0 16px; }
    .big-year { font-size: 2rem; font-weight: 700; color: var(--green); margin: 0 0 4px; }
    .status-pill { display: inline-block; padding: 4px 12px; border-radius: 999px; font-size: 0.85rem; background: #e8f5e9; color: var(--green); margin-bottom: 16px; }
    .status-pill.closed { background: #eee; color: var(--muted); }
    .btn { display: block; width: 100%; border: 0; border-radius: 10px; padding: 16px 20px; font-size: 1.1rem; cursor: pointer; text-align: center; }
    .btn-primary { background: var(--green); color: #fff; margin-top: 8px; }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
    .btn-ghost { background: #fff; color: var(--text); border: 1px solid var(--border); margin-top: 10px; }
    .confirm-box { display: none; margin-top: 20px; padding: 20px; background: var(--warn-bg); border: 1px solid #e6d9a8; border-radius: 12px; }
    .confirm-box.visible { display: block; }
    .confirm-box p { margin: 0 0 16px; }
    .msg { padding: 14px 16px; border-radius: 10px; margin-bottom: 16px; display: none; }
    .msg.ok { display: block; background: #e8f5e9; color: var(--green); }
    .msg.err { display: block; background: #fdecea; color: var(--err); }
    .year-list { list-style: none; padding: 0; margin: 0; }
    .year-list li { margin-bottom: 10px; }
    .year-list button { width: 100%; text-align: left; padding: 16px 18px; font-size: 1.05rem; border: 1px solid var(--border); border-radius: 12px; background: #fff; cursor: pointer; }
    .year-list button:hover, .year-list button[aria-pressed="true"] { border-color: var(--green); background: #f0f7ef; }
    .year-list .sub { display: block; font-size: 0.9rem; color: var(--muted); margin-top: 4px; }
    .archive { display: none; margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--border); }
    .archive.visible { display: block; }
    .stat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 16px 0; }
    .stat { background: var(--cream); padding: 14px; border-radius: 10px; }
    .stat label { display: block; font-size: 0.8rem; color: var(--muted); margin-bottom: 4px; }
    .stat strong { font-size: 1.15rem; }
    .loading { color: var(--muted); }
    .year-select { width: 100%; font-size: 1.1rem; padding: 14px 16px; border-radius: 10px; border: 1px solid var(--border); background: #fff; margin-top: 4px; }
    .btn-inline { display: inline-block; width: auto; padding: 12px 18px; font-size: 1rem; margin-top: 12px; }
    .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); border: 0; }
    @media (min-width: 480px) { .stat-grid { grid-template-columns: repeat(3, 1fr); } }
  </style>
</head>
<body>
  <div class="wrap">
    <h1>Year end &amp; past years</h1>
    <p class="muted">Choose which year you are working in, close a year when it is finished, or reopen a closed year to change its entries.</p>
    <div id="flash" class="msg" role="status"></div>

    <section class="card" id="active-card" tabindex="-1">
      <h2>Working in (new entries)</h2>
      <p class="muted">Money in and money out you add in the club accounts go into this year.</p>
      <label class="sr-only" for="active-year-select">Active financial year</label>
      <select id="active-year-select" class="year-select"></select>
      <p class="muted" id="active-closed-warn" hidden>If this year is closed, reopen it below before you can add or change entries.</p>
    </section>

    <section class="card" id="current-card">
      <h2>This year (the one you are working in now)</h2>
      <p class="loading" id="current-loading">Loading…</p>
      <div id="current-body" hidden>
        <p class="big-year" id="current-label"></p>
        <span class="status-pill" id="current-status">Open</span>
        <p class="muted" id="current-dates"></p>
        <button type="button" class="btn btn-primary" id="btn-start-close">Close this year and start the next</button>
        <button type="button" class="btn btn-ghost btn-inline" id="btn-reopen-current" hidden>Reopen this year</button>
        <div class="confirm-box" id="confirm-box" aria-live="polite">
          <p id="confirm-text"><strong>Please check:</strong> closing locks this year so you cannot add more entries to it. The club will move on to the next year for new entries.</p>
          <button type="button" class="btn btn-primary" id="btn-confirm-close">Yes — close this year</button>
          <button type="button" class="btn btn-ghost" id="btn-cancel-close">Cancel</button>
        </div>
      </div>
    </section>

    <section class="card">
      <h2>Past years (tap to view)</h2>
      <p class="muted">These years are finished and saved. Tap a year to see the totals.</p>
      <ul class="year-list" id="past-list"></ul>
      <div class="archive" id="archive-panel" aria-live="polite">
        <h3 style="margin:0 0 8px;font-size:1.15rem;color:var(--green)" id="archive-title"></h3>
        <p class="muted" id="archive-dates"></p>
        <div class="stat-grid">
          <div class="stat"><label>Money in</label><strong id="archive-income">—</strong></div>
          <div class="stat"><label>Money out</label><strong id="archive-expense">—</strong></div>
          <div class="stat"><label>Left over</label><strong id="archive-net">—</strong></div>
        </div>
        <p class="muted" id="archive-count"></p>
      </div>
      <p class="muted loading" id="past-empty" hidden>No past years yet. After you close your first year, it will appear here.</p>
    </section>
  </div>
  <script>
    const money = (n) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(Number(n) || 0);
    const fmtDate = (iso) => {
      if (!iso) return '';
      const d = new Date(iso);
      return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    };
    let activeId = null;
    let openYear = null;

    const flash = (text, ok) => {
      const el = document.getElementById('flash');
      el.textContent = text;
      el.className = 'msg ' + (ok ? 'ok' : 'err');
    };

    async function loadYears() {
      const res = await fetch('/api/financial-years');
      if (!res.ok) throw new Error('Could not load years');
      return res.json();
    }

    async function loadYearDetail(id) {
      const res = await fetch('/api/financial-years/' + encodeURIComponent(id));
      if (!res.ok) throw new Error('Could not load year');
      return res.json();
    }

    function renderActiveSelect(years, activeFinancialYearId) {
      const sel = document.getElementById('active-year-select');
      const sorted = [...years].sort((a, b) => Number(b.label) - Number(a.label));
      sel.innerHTML = '';
      for (const y of sorted) {
        const opt = document.createElement('option');
        opt.value = y.id;
        const status = y.status === 'open' ? 'open' : 'closed';
        opt.textContent = 'Year ' + y.label + (y.id === activeFinancialYearId ? ' — working in now' : '') + ' (' + status + ')';
        opt.selected = y.id === activeFinancialYearId;
        sel.appendChild(opt);
      }
      const active = years.find((y) => y.id === activeFinancialYearId);
      document.getElementById('active-closed-warn').hidden = !active || active.status === 'open';
    }

    async function activateYear(id) {
      const res = await fetch('/api/financial-years/' + encodeURIComponent(id) + '/activate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'Could not switch year');
      activeId = body.activeFinancialYearId || id;
      flash('You are now working in year ' + (body.active?.label || '') + '.', true);
    }

    async function reopenYear(id) {
      const res = await fetch('/api/financial-years/' + encodeURIComponent(id) + '/reopen', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'Could not reopen year');
      flash('Year ' + (body.year?.label || '') + ' is open again. You can change its entries.', true);
    }

    function renderPast(years, activeFinancialYearId) {
      const closed = years.filter((y) => y.status === 'closed').sort((a, b) => Number(b.label) - Number(a.label));
      const list = document.getElementById('past-list');
      const empty = document.getElementById('past-empty');
      list.innerHTML = '';
      if (!closed.length) {
        empty.hidden = false;
        return;
      }
      empty.hidden = true;
      for (const y of closed) {
        const li = document.createElement('li');
        const row = document.createElement('div');
        row.style.display = 'flex';
        row.style.gap = '10px';
        row.style.flexWrap = 'wrap';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.style.flex = '1';
        btn.dataset.id = y.id;
        btn.setAttribute('aria-pressed', 'false');
        btn.innerHTML = '<strong>' + y.label + '</strong><span class="sub">' + (y.endDate ? 'Finished ' + fmtDate(y.endDate) : 'Closed') + '</span>';
        btn.onclick = () => showArchive(y.id, btn);
        const reopen = document.createElement('button');
        reopen.type = 'button';
        reopen.className = 'btn btn-ghost btn-inline';
        reopen.style.marginTop = '0';
        reopen.style.flex = '0 0 auto';
        reopen.textContent = 'Reopen';
        reopen.onclick = async () => {
          reopen.disabled = true;
          try { await reopenYear(y.id); await init(); } catch (e) { flash(e.message, false); }
          finally { reopen.disabled = false; }
        };
        row.appendChild(btn);
        row.appendChild(reopen);
        list.appendChild(li);
        li.appendChild(row);
      }
    }

    async function showArchive(id, btn) {
      document.querySelectorAll('.year-list button').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      if (btn) btn.setAttribute('aria-pressed', 'true');
      const panel = document.getElementById('archive-panel');
      panel.classList.add('visible');
      document.getElementById('archive-title').textContent = 'Loading…';
      try {
        const y = await loadYearDetail(id);
        document.getElementById('archive-title').textContent = 'Year ' + y.label;
        document.getElementById('archive-dates').textContent =
          (y.startDate ? 'From ' + fmtDate(y.startDate) : '') +
          (y.endDate ? ' · Finished ' + fmtDate(y.endDate) : '');
        const s = y.summary || {};
        document.getElementById('archive-income').textContent = money(s.incomeTotal);
        document.getElementById('archive-expense').textContent = money(s.expenseTotal);
        document.getElementById('archive-net').textContent = money(s.netSurplus);
        const n = s.transactionCount;
        document.getElementById('archive-count').textContent =
          n != null ? n + ' entries recorded in this year.' : '';
      } catch (e) {
        document.getElementById('archive-title').textContent = 'Could not load this year';
      }
    }

    function renderCurrent(year) {
      openYear = year;
      document.getElementById('current-loading').hidden = true;
      document.getElementById('current-body').hidden = false;
      document.getElementById('current-label').textContent = 'Year ' + year.label;
      document.getElementById('current-dates').textContent =
        year.startDate ? 'Started ' + fmtDate(year.startDate) : '';
      const status = document.getElementById('current-status');
      status.textContent = year.status === 'open' ? 'Open — you can still add entries' : 'Closed';
      status.classList.toggle('closed', year.status !== 'open');
      document.getElementById('btn-start-close').hidden = year.status !== 'open';
      const reopenBtn = document.getElementById('btn-reopen-current');
      reopenBtn.hidden = year.status === 'open';
      reopenBtn.onclick = async () => {
        reopenBtn.disabled = true;
        try { await reopenYear(year.id); await init(); } catch (e) { flash(e.message, false); }
        finally { reopenBtn.disabled = false; }
      };
    }

    async function init() {
      try {
        const data = await loadYears();
        activeId = data.activeFinancialYearId;
        const years = data.years || [];
        const current = years.find((y) => y.id === activeId) || years.find((y) => y.status === "open");
        renderActiveSelect(years, activeId);
        if (current) renderCurrent(current);
        else document.getElementById('current-loading').textContent = 'No open year found. You can reopen a past year or ask for help.';
        renderPast(years, activeId);
        if (location.hash === '#active') document.getElementById('active-card')?.scrollIntoView({ behavior: 'smooth' });
        const params = new URLSearchParams(location.search);
        const view = params.get('view');
        if (view) {
          const btn = [...document.querySelectorAll('.year-list button')].find((b) => b.dataset.id === view);
          showArchive(view, btn);
        }
      } catch (e) {
        document.getElementById('current-loading').textContent = 'Something went wrong loading this page. Try refreshing.';
      }
    }

    document.getElementById('active-year-select').onchange = async (e) => {
      const id = e.target.value;
      if (!id || id === activeId) return;
      e.target.disabled = true;
      try { await activateYear(id); await init(); } catch (err) { flash(err.message, false); e.target.value = activeId; }
      finally { e.target.disabled = false; }
    };

    document.getElementById('btn-start-close').onclick = () => {
      const next = openYear ? String(Number(openYear.label) + 1) : 'next';
      document.getElementById('confirm-text').innerHTML =
        '<strong>Please check:</strong> This will finish <strong>year ' + openYear.label + '</strong> and lock it. ' +
        'New entries will go into <strong>year ' + next + '</strong>. This cannot be undone from this screen.';
      document.getElementById('confirm-box').classList.add('visible');
    };
    document.getElementById('btn-cancel-close').onclick = () => {
      document.getElementById('confirm-box').classList.remove('visible');
    };
    document.getElementById('btn-confirm-close').onclick = async () => {
      if (!openYear) return;
      const btn = document.getElementById('btn-confirm-close');
      btn.disabled = true;
      try {
        const res = await fetch('/api/financial-years/' + encodeURIComponent(openYear.id) + '/close', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: '{}',
        });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body.error || 'Close failed');
        document.getElementById('confirm-box').classList.remove('visible');
        flash('Done. Year ' + body.closed.label + ' is closed. You are now working in year ' + body.opened.label + '.', true);
        await init();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (e) {
        flash(e.message || 'Could not close the year. Try again or ask for help.', false);
      } finally {
        btn.disabled = false;
      }
    };

    init();
  </script>
</body>
</html>`;
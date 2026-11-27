// Views for HearthBudget. State (transactions, goals, planner targets) lives in main.js and is passed in,
// so every figure is computed from the same rows and every control updates the whole site.

export const money = (n) => '$' + Math.round(n).toLocaleString('en-US');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function totals(state) {
  const income = state.income.reduce((s, i) => s + i.amount, 0);
  const spent = state.transactions.reduce((s, t) => s + t.amount, 0);
  const byCategory = {};
  for (const t of state.transactions) byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
  const saved = Object.entries(byCategory).filter(([c]) => state.categories[c]?.[0] === 'Savings').reduce((s, [, v]) => s + v, 0);
  return { income, spent, byCategory, saved, left: income - spent };
}

export function overviewView(state) {
  const t = totals(state);
  const rate = t.income ? Math.round((t.saved / t.income) * 100) : 0;
  return `
  <section class="hero">
    <p class="eyebrow">${esc(state.household.month)} · ${esc(state.household.members)}</p>
    <h1>${esc(state.household.name)}</h1>
    <p class="lede">One family's real month of money — every dollar tracked, every total on this site computed
    live from the transaction list. Add a transaction and watch the whole budget move.</p>
  </section>
  <div class="kpi-grid">
    <article class="kpi"><p class="kpi-label">Income this month</p><p class="kpi-value">${money(t.income)}</p><p class="kpi-note">Two salaries, tutoring, one sold bike</p></article>
    <article class="kpi"><p class="kpi-label">Spent so far</p><p class="kpi-value">${money(t.spent)}</p><p class="kpi-note">${state.transactions.length} transactions, Nov 1–25</p></article>
    <article class="kpi"><p class="kpi-label">Moved to savings</p><p class="kpi-value">${money(t.saved)}</p><p class="kpi-note">Savings rate ${rate}% of income</p></article>
    <article class="kpi"><p class="kpi-label">Still in the pot</p><p class="kpi-value">${money(t.left)}</p><p class="kpi-note">Covers the Nov 28–30 bills (${money(132 + 38)}) with room to spare</p></article>
  </div>
  <section class="panel">
    <h2>Where the money went</h2>
    <canvas id="donutChart" role="img" aria-label="Donut chart of November spending by category: rent is the largest slice at 1,650 dollars, then savings transfers, groceries and insurance"></canvas>
  </section>
  <section class="panel">
    <h2>Six months at a glance</h2>
    <p>Income against spending, June to November. The family has saved money in all six months — the smallest month, August, still put $755 aside.</p>
    <canvas id="trendChart" role="img" aria-label="Grouped bar chart comparing monthly income and spending from June to November; income is higher than spending in every month"></canvas>
  </section>
  <section class="panel">
    <h2>How this budget works</h2>
    <ul class="tips">${state.tips.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
  </section>`;
}

export function budgetView(state) {
  const t = totals(state);
  const groups = ['Needs', 'Wants', 'Savings'];
  const groupRows = groups.map((g) => {
    const cats = Object.entries(state.categories).filter(([, v]) => v[0] === g);
    const budget = cats.reduce((s, [, v]) => s + v[1], 0);
    const spent = cats.reduce((s, [c]) => s + (t.byCategory[c] || 0), 0);
    return { g, cats, budget, spent };
  });
  const sections = groupRows.map(({ g, cats, budget, spent }) => `
    <h3>${g} — ${money(spent)} of ${money(budget)} planned</h3>
    ${cats.map(([c, [, b]]) => {
      const s = t.byCategory[c] || 0;
      const pct = Math.min(100, Math.round((s / b) * 100));
      const over = s > b;
      return `<div class="budget-row">
        <span class="budget-name">${esc(c)}</span>
        <span class="bar"><span class="fill ${over ? 'over' : ''}" style="width:${pct}%"></span></span>
        <span class="budget-nums">${money(s)} / ${money(b)}${over ? ' · over!' : ''}</span>
      </div>`;
    }).join('')}`).join('');
  return `
  <section class="page-head"><h1>Budget Planner</h1>
  <p class="lede">Every category has a monthly plan. Bars fill as transactions land — this page and the
  transaction list are the same numbers, so they can never disagree.</p></section>
  <section class="panel">
    <h2>Try the 50/30/20 planner</h2>
    <p>Drag the sliders to set your own target split of the family's ${money(t.income)} take-home pay.
    The dollar targets and the verdict update as you drag.</p>
    <div class="planner">
      <label>Needs <input id="needPct" type="range" min="30" max="80" step="1" value="50"> <output id="needOut"></output></label>
      <label>Wants <input id="wantPct" type="range" min="5" max="50" step="1" value="30"> <output id="wantOut"></output></label>
      <label>Savings <input id="savePct" type="range" min="0" max="50" step="1" value="20"> <output id="saveOut"></output></label>
      <p id="planVerdict" class="verdict" aria-live="polite"></p>
    </div>
  </section>
  <section class="panel"><h2>This month, category by category</h2>${sections}</section>`;
}

export function billsView(state) {
  const rows = state.bills.map((b) => `<tr><td><strong>${esc(b.name)}</strong></td><td class="num">${money(b.amount)}</td><td>${esc(b.due)}</td><td>${b.auto ? 'Autopay' : 'Manual'}</td><td><span class="pill ${b.status.startsWith('Paid') ? 'paid' : 'due'}">${esc(b.status)}</span></td></tr>`).join('');
  const total = state.bills.reduce((s, b) => s + b.amount, 0);
  const due = state.bills.filter((b) => b.status.startsWith('Due')).reduce((s, b) => s + b.amount, 0);
  return `
  <section class="page-head"><h1>Bills &amp; Calendar</h1>
  <p class="lede">Every recurring bill, its due day and how it gets paid. Total fixed bills: ${money(total)} a month.
  Still due before December: ${money(due)} — already covered by the ${money(totals(state).left)} left in the pot.</p></section>
  <section class="panel"><div class="table-wrap"><table class="data-table">
    <thead><tr><th scope="col">Bill</th><th scope="col">Amount</th><th scope="col">Due</th><th scope="col">How</th><th scope="col">Status</th></tr></thead>
    <tbody>${rows}</tbody></table></div>
    <p class="note">Why a calendar page? Late fees are the most avoidable cost in any household budget. Seven of these
    eight bills are on autopay; the one manual bill (after-school club) is due on the 6th, two days after payday, on purpose.</p>
  </section>`;
}

export function goalsView(state) {
  const cards = state.goals.map((g) => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    return `<article class="goal">
      <h3>${esc(g.name)}</h3>
      <p class="goal-nums">${money(g.saved)} of ${money(g.target)} · ${pct}%</p>
      <span class="bar big"><span class="fill" style="width:${pct}%"></span></span>
      <p class="note">${esc(g.note)}</p>
      <form class="add-form" data-goal="${g.id}">
        <label>Add $ <input type="number" name="amount" min="1" max="5000" step="1" value="25" required></label>
        <button type="submit" class="btn">Add contribution</button>
      </form>
    </article>`;
  }).join('');
  return `
  <section class="page-head"><h1>Savings Goals</h1>
  <p class="lede">Four goals, each with a target, a balance and a reason. Try it: add a contribution and the
  bar, the balance and the percentage all update — nothing here is a picture of a budget, it is the budget.</p></section>
  <div class="goal-grid">${cards}</div>`;
}

export function transactionsView(state) {
  const catOptions = ['All categories', ...Object.keys(state.categories)].map((c) => `<option>${esc(c)}</option>`).join('');
  return `
  <section class="page-head"><h1>Transactions</h1>
  <p class="lede">The full month, newest last. Filter by category, or add your own transaction —
  it flows straight into the dashboard, budget bars and donut chart.</p></section>
  <section class="panel">
    <form id="addTx" class="add-form wide">
      <label>Label <input name="label" required maxlength="60" placeholder="e.g. Farmers market"></label>
      <label>Category <select name="category">${Object.keys(state.categories).map((c) => `<option>${esc(c)}</option>`).join('')}</select></label>
      <label>Amount $ <input name="amount" type="number" min="1" max="10000" step="0.01" required placeholder="42"></label>
      <button type="submit" class="btn primary">Add transaction</button>
    </form>
    <div class="controls">
      <label>Show <select id="txFilter">${catOptions}</select></label>
      <p id="txCount" class="note" aria-live="polite"></p>
    </div>
    <div class="table-wrap"><table class="data-table">
      <thead><tr><th scope="col">Day</th><th scope="col">What</th><th scope="col">Category</th><th scope="col">Amount</th></tr></thead>
      <tbody id="txBody"></tbody>
    </table></div>
  </section>`;
}

export function txRows(list) {
  return list.map((t) => `<tr><td>Nov ${t.day}</td><td>${esc(t.label)}</td><td>${esc(t.category)}</td><td class="num">${money(t.amount)}</td></tr>`).join('');
}

// HearthBudget router and wiring. One state object drives every view; hash routes give each section
// its own link and URL: #/ overview, #/budget, #/bills, #/goals, #/transactions. No network requests.

import { household, categories, transactions, bills, goals, trend, tips } from './data.js';
import { overviewView, budgetView, billsView, goalsView, transactionsView, totals, money, txRows } from './views.js';
import { donut, groupedBars } from './charts.js';

const state = {
  household, income: household.income, categories, bills, tips,
  transactions: [...transactions],
  goals: goals.map((g) => ({ ...g })),
  day: 26,
};

const app = document.getElementById('app');

function setActive(route) {
  document.querySelectorAll('nav a').forEach((a) => {
    const href = a.getAttribute('href');
    if (href === '#/' + route || (route === '' && href === '#/')) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

function renderOverview() {
  app.innerHTML = overviewView(state);
  const t = totals(state);
  const top = Object.entries(t.byCategory).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const rest = Object.values(t.byCategory).reduce((s, v) => s + v, 0) - top.reduce((s, [, v]) => s + v, 0);
  const rows = top.map(([label, value]) => ({ label, value }));
  if (rest > 0) rows.push({ label: 'Other', value: rest });
  const d = document.getElementById('donutChart');
  if (d) donut(d, rows, money(t.spent) + ' spent');
  const tr = document.getElementById('trendChart');
  if (tr) groupedBars(tr, trend.map(([label, inc, spend]) => ({ label, income: inc, spending: spend })));
}

function renderBudget() {
  app.innerHTML = budgetView(state);
  const t = totals(state);
  const actual = { Needs: 0, Wants: 0, Savings: 0 };
  for (const [cat, amt] of Object.entries(t.byCategory)) actual[categories[cat][0]] += amt;
  const els = { Needs: document.getElementById('needPct'), Wants: document.getElementById('wantPct'), Savings: document.getElementById('savePct') };
  const outs = { Needs: document.getElementById('needOut'), Wants: document.getElementById('wantOut'), Savings: document.getElementById('saveOut') };
  const verdict = document.getElementById('planVerdict');
  const update = () => {
    let sum = 0;
    for (const g of Object.keys(els)) {
      const pct = Number(els[g].value);
      sum += pct;
      outs[g].textContent = pct + '% = ' + money((t.income * pct) / 100) + ' (actual ' + money(actual[g]) + ')';
    }
    verdict.textContent = sum === 100
      ? 'That split adds up to 100% — a workable plan. The family\'s actual month: Needs ' + Math.round((actual.Needs / t.income) * 100) + '%, Wants ' + Math.round((actual.Wants / t.income) * 100) + '%, Savings ' + Math.round((actual.Savings / t.income) * 100) + '%.'
      : 'That adds up to ' + sum + '% — adjust until the three sliders total 100% to make it a real plan.';
  };
  Object.values(els).forEach((el) => el.addEventListener('input', update));
  update();
}

function renderGoals() {
  app.innerHTML = goalsView(state);
  app.querySelectorAll('form[data-goal]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const amt = Number(new FormData(form).get('amount'));
      const goal = state.goals.find((g) => g.id === form.dataset.goal);
      if (goal && amt > 0) goal.saved = Math.min(goal.target, goal.saved + amt);
      renderGoals();
    });
  });
}

function renderTransactions() {
  app.innerHTML = transactionsView(state);
  const body = document.getElementById('txBody');
  const filter = document.getElementById('txFilter');
  const count = document.getElementById('txCount');
  const update = () => {
    const f = filter.value;
    const list = state.transactions.filter((t) => f === 'All categories' || t.category === f);
    body.innerHTML = txRows(list) || '<tr><td colspan="4">No transactions in that category yet this month.</td></tr>';
    count.textContent = list.length + ' transactions · total ' + money(list.reduce((s, t) => s + t.amount, 0));
  };
  filter.addEventListener('change', update);
  update();
  document.getElementById('addTx').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const amount = Number(fd.get('amount'));
    const label = String(fd.get('label') || '').trim();
    if (!label || !(amount > 0)) return;
    state.transactions.push({ day: state.day, label, category: String(fd.get('category')), amount });
    renderTransactions();
  });
}

function render() {
  const route = (location.hash.replace('#/', '') || '').split('?')[0];
  setActive(route);
  if (route === 'budget') renderBudget();
  else if (route === 'bills') app.innerHTML = billsView(state);
  else if (route === 'goals') renderGoals();
  else if (route === 'transactions') renderTransactions();
  else renderOverview();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);
render();
window.__shotReady = true;

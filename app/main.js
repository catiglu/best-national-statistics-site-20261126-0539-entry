// Router + page controller. Reads the hash, paints the page, wires up controls.
import { pages, titles } from './views.js';
import { counties } from './data.js';

const app = document.getElementById('app');
const navLinks = [...document.querySelectorAll('#nav a')];

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const key = raw.split('/')[0] || 'overview';
  return key in pages ? key : 'overview';
}

function setActiveNav(key) {
  for (const a of navLinks) a.classList.toggle('active', a.dataset.route === key);
}

// Press "/" anywhere to jump to the region search (a small usability touch).
window.addEventListener('keydown', (e) => {
  if (e.key === '/' && parseHash() !== 'regions') {
    e.preventDefault();
    location.hash = '#/regions';
    requestAnimationFrame(() => document.getElementById('region-search')?.focus());
  }
});

// --- Regions table: search + sort, all client side ---
function wireRegions() {
  const tbody = document.querySelector('#region-table tbody');
  const search = document.getElementById('region-search');
  const count = document.getElementById('region-count');
  const seg = document.getElementById('region-sort');
  const headers = [...document.querySelectorAll('#region-table th')];
  if (!tbody) return;

  let sortKey = 'pop';
  let sortDir = -1; // -1 desc, 1 asc
  let query = '';

  function render() {
    let rows = counties.filter((c) => {
      const hay = (c.name + ' ' + c.seat).toLowerCase();
      return hay.includes(query);
    });
    rows.sort((a, b) => {
      let av = a[sortKey], bv = b[sortKey];
      if (typeof av === 'string') return sortDir * av.localeCompare(bv);
      return sortDir * (av - bv);
    });
    const maxPop = Math.max(...counties.map((c) => c.pop));
    tbody.innerHTML = rows.map((c) => `<tr>
      <td><b>${c.name}</b></td>
      <td>${c.seat}</td>
      <td class="num bar-cell"><span class="fill" style="width:${(c.pop / maxPop * 100).toFixed(1)}%"></span><span>${c.pop.toLocaleString('en-US')}</span></td>
      <td class="num">${c.area.toLocaleString('en-US')}</td>
    </tr>`).join('');
    count.textContent = `${rows.length} of ${counties.length} counties shown`;
    for (const h of headers) {
      h.classList.toggle('sorted', h.dataset.key === sortKey);
      h.classList.toggle('asc', h.dataset.key === sortKey && sortDir === 1);
    }
  }

  search?.addEventListener('input', (e) => { query = e.target.value.trim().toLowerCase(); render(); });
  seg?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-sort]');
    if (!btn) return;
    for (const b of seg.querySelectorAll('button')) b.classList.toggle('on', b === btn);
    sortKey = btn.dataset.sort;
    sortDir = sortKey === 'name' ? 1 : -1;
    render();
  });
  for (const h of headers) h.addEventListener('click', () => {
    const key = h.dataset.key;
    if (sortKey === key) sortDir *= -1; else { sortKey = key; sortDir = key === 'name' ? 1 : -1; }
    render();
  });

  render();
}

function paint() {
  const key = parseHash();
  setActiveNav(key);
  app.innerHTML = pages[key]();
  document.title = `${titles[key]} · Estonia in Numbers`;
  if (key === 'regions') wireRegions();
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}

window.addEventListener('hashchange', paint);
paint();
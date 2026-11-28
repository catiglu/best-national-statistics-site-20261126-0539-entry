// HTML for each page. All values escaped before going into the page.
import { country, indicators, populationSeries, gdpSeries, ageGroups, sectors, counties, tradePartners } from './data.js';
import { lineChart, barChart, hBars, donut } from './charts.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const fmtInt = (n) => n.toLocaleString('en-US');

function hero() {
  return `<section class="hero reveal">
    <h1>${country.flag} ${esc(country.name)} in Numbers</h1>
    <p>A compact, offline atlas of a small Baltic nation — its people, its economy, its fifteen counties and the goods it sends abroad. Every figure is a real published statistic, rounded for reading.</p>
    <div class="meta">
      <span>Capital <b>${esc(country.capital)}</b></span>
      <span>Area <b>${fmtInt(country.area)} km²</b></span>
      <span>Currency <b>${esc(country.currency)}</b></span>
      <span>EU member since <b>${country.joinedEU}</b></span>
    </div>
  </section>`;
}

function card(i) {
  const value = i.unit === 'B €' || i.unit === '€'
    ? `${i.value.toLocaleString('en-US')}`
    : fmtInt(i.value);
  return `<article class="card reveal">
    <h3>${esc(i.label)}</h3>
    <div class="big">${esc(value)}<small>${esc(i.unit)}</small></div>
    <div class="note">${esc(i.note)}</div>
    <span class="trend">${esc(i.trend)}</span>
  </article>`;
}

export function overview() {
  return `${hero()}
  <div class="section-head"><h2>At a glance</h2><span class="sub">Headline indicators</span></div>
  <div class="grid cards">${indicators.map(card).join('')}</div>
  <div class="section-head"><h2>Population &amp; output</h2><span class="sub">2000 → 2024</span></div>
  <div class="grid two">
    <div class="panel reveal"><h3>Population over time</h3>
      <p class="hint">Resident population at the start of each year.</p>
      ${lineChart(populationSeries, { color: '#0057b8', fill: 'rgba(0,87,184,.12)' })}
    </div>
    <div class="panel reveal"><h3>GDP over time</h3>
      <p class="hint">Gross domestic product, billion euros.</p>
      ${barChart(gdpSeries, { color: '#7c3aed', unit: ' B €' })}
    </div>
  </div>`;
}

export function population() {
  const total = ageGroups.reduce((s, d) => s + d.share, 0);
  const rows = ageGroups.map((a) => ({ label: a.group + ' years', value: a.share }))
    .map((r) => ({ ...r, value: r.value }));
  return `<div class="section-head"><h2>Population</h2><span class="sub">Who lives in Estonia</span></div>
  <div class="grid two">
    <div class="panel reveal"><h3>Age structure, 2023</h3>
      <p class="hint">Share of the population by broad age band (sums to ${total.toFixed(1)}%).</p>
      ${hBars(rows, { max: 100, color: '#0057b8', unit: '%' })}
    </div>
    <div class="panel reveal"><h3>Population change</h3>
      <p class="hint">After years of decline, the population has turned upward since 2020.</p>
      ${lineChart(populationSeries, { color: '#16a34a', fill: 'rgba(22,163,74,.12)' })}
      <div class="legend"><span><i style="background:#16a34a"></i>Resident population</span></div>
    </div>
  </div>
  <div class="section-head"><h2>Counties by population</h2><span class="sub">Top 6 of 15</span></div>
  <div class="panel reveal">
    ${hBars(counties.slice(0, 6).map((c) => ({ label: c.name, value: c.pop })), { color: '#2563eb' })}
  </div>`;
}

export function economy() {
  const legend = sectors.map((s) => `<span><i style="background:${s.color}"></i>${esc(s.name)} ${s.share}%</span>`).join('');
  return `<div class="section-head"><h2>Economy</h2><span class="sub">Output, structure and jobs</span></div>
  <div class="grid cards">
    ${card(indicators.find((i) => i.key === 'gdp'))}
    ${card(indicators.find((i) => i.key === 'gdpCap'))}
    ${card(indicators.find((i) => i.key === 'unemp'))}
  </div>
  <div class="grid two" style="margin-top:16px">
    <div class="panel reveal"><h3>GDP growth</h3>
      <p class="hint">Nominal GDP in billion euros, 2000–2023.</p>
      ${barChart(gdpSeries, { color: '#2563eb', unit: ' B €' })}
    </div>
    <div class="panel reveal"><h3>What makes the GDP</h3>
      <p class="hint">Broad sector split of output, 2023.</p>
      <div style="display:flex;align-items:center;gap:20px;flex-wrap:wrap">
        ${donut(sectors)}
        <div class="legend" style="flex-direction:column;gap:10px">${legend}</div>
      </div>
    </div>
  </div>`;
}

export function regions() {
  return `<div class="section-head"><h2>Regions</h2><span class="sub">The 15 counties (maakonnad)</span></div>
  <div class="panel reveal">
    <div class="controls">
      <input type="search" id="region-search" placeholder="Search counties or seats…" aria-label="Search counties">
      <div class="seg" id="region-sort" role="group" aria-label="Sort counties">
        <button data-sort="pop" class="on">Population</button>
        <button data-sort="area">Area</button>
        <button data-sort="name">Name</button>
      </div>
    </div>
    <table id="region-table">
      <thead><tr>
        <th data-key="name">County</th>
        <th data-key="seat">Seat</th>
        <th data-key="pop" class="num sorted">Population</th>
        <th data-key="area" class="num">Area km²</th>
      </tr></thead>
      <tbody></tbody>
    </table>
    <p class="hint" id="region-count" style="margin-top:12px"></p>
  </div>`;
}

export function trade() {
  return `<div class="section-head"><h2>Trade</h2><span class="sub">Where Estonian goods go</span></div>
  <div class="grid two">
    <div class="panel reveal"><h3>Main export partners, 2023</h3>
      <p class="hint">Share of goods exports by destination.</p>
      ${hBars(tradePartners.map((p) => ({ label: p.name, value: p.share })), { color: '#7c3aed', unit: '%' })}
    </div>
    <div class="panel reveal"><h3>Reading the chart</h3>
      <p class="hint">Estonia's exports are concentrated on its neighbours across the Baltic Sea.</p>
      <ul style="margin:0;padding-left:18px;line-height:1.9">
        <li><b>Finland</b> is the single largest customer at 16%.</li>
        <li><b>Latvia</b> and <b>Lithuania</b> together take about a fifth.</li>
        <li><b>Sweden</b> and <b>Germany</b> round out the top five.</li>
        <li>The remaining 47% is spread across the wider EU and beyond.</li>
      </ul>
    </div>
  </div>`;
}

export const pages = { overview, population, economy, regions, trade };
export const titles = {
  overview: 'Overview',
  population: 'Population',
  economy: 'Economy',
  regions: 'Regions',
  trade: 'Trade',
};
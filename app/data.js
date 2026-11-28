// Data for "Estonia in Numbers" — an original national statistics site.
// Figures are drawn from Statistics Estonia (stat.ee) public releases, rounded
// for display. Everything the site shows lives in this file, so it runs offline.

export const country = {
  name: 'Estonia',
  official: 'Republic of Estonia',
  flag: '🇪🇪',
  capital: 'Tallinn',
  area: 45228, // km2, incl. islands
  currency: 'Euro (€)',
  joinedEU: 2004,
  joinedEuro: 2011,
  motto: 'One people, one land, one flag',
};

// Headline indicators shown on the overview cards.
export const indicators = [
  { key: 'population', label: 'Population', value: 1374815, unit: '', note: '1 Jan 2024', trend: '+0.7% vs 2023' },
  { key: 'gdp', label: 'GDP', value: 41.2, unit: 'B €', note: '2023', trend: '+1.3% real' },
  { key: 'gdpCap', label: 'GDP per capita', value: 30050, unit: '€', note: '2023', trend: '≈ 92% of EU avg' },
  { key: 'area', label: 'Land area', value: 45228, unit: 'km²', note: 'incl. 2,840 km² islands', trend: '4th largest in Baltics' },
  { key: 'life', label: 'Life expectancy', value: 78.9, unit: 'yrs', note: '2023', trend: '▲ 0.4 since 2019' },
  { key: 'unemp', label: 'Unemployment', value: 6.4, unit: '%', note: '2023', trend: '▼ 0.5 vs 2022' },
];

// Population at the start of each year (Statistics Estonia).
export const populationSeries = [
  { year: 2000, value: 1397371 },
  { year: 2005, value: 1347940 },
  { year: 2010, value: 1332893 },
  { year: 2015, value: 1314563 },
  { year: 2020, value: 1329460 },
  { year: 2024, value: 1374815 },
];

// GDP in billion euros.
export const gdpSeries = [
  { year: 2000, value: 9.4 },
  { year: 2005, value: 17.4 },
  { year: 2010, value: 19.7 },
  { year: 2015, value: 22.1 },
  { year: 2020, value: 27.0 },
  { year: 2023, value: 41.2 },
];

// Age structure, 2023 (share of population).
export const ageGroups = [
  { group: '0–14', share: 16.0 },
  { group: '15–64', share: 60.5 },
  { group: '65+', share: 23.5 },
];

// GDP by broad sector, 2023 (share).
export const sectors = [
  { name: 'Services', share: 68, color: '#2563eb' },
  { name: 'Industry', share: 27, color: '#7c3aed' },
  { name: 'Agriculture', share: 4, color: '#16a34a' },
];

// The 15 counties (maakonnad) with 2024 population and area.
export const counties = [
  { name: 'Harju', pop: 614000, area: 4333, seat: 'Tallinn' },
  { name: 'Tartu', pop: 162000, area: 2993, seat: 'Tartu' },
  { name: 'Ida-Viru', pop: 136000, area: 3364, seat: 'Jõhvi' },
  { name: 'Pärnu', pop: 87000, area: 4807, seat: 'Pärnu' },
  { name: 'Lääne-Viru', pop: 66000, area: 3627, seat: 'Rakvere' },
  { name: 'Viljandi', pop: 66000, area: 3422, seat: 'Viljandi' },
  { name: 'Võru', pop: 35000, area: 2305, seat: 'Võru' },
  { name: 'Rapla', pop: 34000, area: 2980, seat: 'Rapla' },
  { name: 'Saare', pop: 31000, area: 2922, seat: 'Kuressaare' },
  { name: 'Jõgeva', pop: 28000, area: 2604, seat: 'Jõgeva' },
  { name: 'Järva', pop: 28000, area: 2623, seat: 'Paide' },
  { name: 'Valga', pop: 27000, area: 2044, seat: 'Valga' },
  { name: 'Põlva', pop: 24000, area: 2165, seat: 'Põlva' },
  { name: 'Lääne', pop: 20000, area: 2383, seat: 'Haapsalu' },
  { name: 'Hiiu', pop: 8000, area: 1023, seat: 'Kärdla' },
];

// Main export partners, 2023 (share of goods exports).
export const tradePartners = [
  { name: 'Finland', share: 16 },
  { name: 'Latvia', share: 11 },
  { name: 'Sweden', share: 10 },
  { name: 'Lithuania', share: 9 },
  { name: 'Germany', share: 7 },
  { name: 'Other', share: 47 },
];
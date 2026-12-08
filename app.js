'use strict';

/* VétoPoso : script compatible avec les index.html et medicaments.js du dépôt. */
const state = {
  view: 'home',
  category: null,
  species: 'Toutes',
  query: '',
  drug: null,
  protocol: null,
  calculatorSpecies: '',
  calculatorProtocolId: ''
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const drugs = () => Array.isArray(window.DRUGS) ? window.DRUGS : [];
const categories = () => Array.isArray(window.CATEGORIES_CONFIG) ? window.CATEGORIES_CONFIG : [];
const protocolsOf = (drug) => Array.isArray(drug?.protocols) ? drug.protocols : [];
const categoryNames = (drug) => Array.isArray(drug?.categories) ? drug.categories : (drug?.category ? [drug.category] : []);
const protocolSpecies = (protocol, drug) => Array.isArray(protocol?.species) && protocol.species.length ? protocol.species : (drug?.species || []);
const normalize = (value = '') => String(value).toLocaleLowerCase('fr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
const esc = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const textHtml = (value = '') => esc(value).replace(/\n/g, '<br>');
const numberFr = (value) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 3 }).format(value);
const emojiForSpecies = (species) => ({Chien:'🐕', Chat:'🐈', NAC:'🐇', Équin:'🐎', Bovin:'🐄', Ovin:'🐑', Caprin:'🐐', Porcin:'🐖'}[species] || '🐾');
const categoryInfo = (name) => categories().find((item) => item.name === name) || {name, emoji:'💊', className:''};
const protocolName = (protocol) => protocol.title || protocol.indication || 'Protocole';

function doseLabel(protocol) {
  if (protocol.doseText) return protocol.doseText;
  const min = protocol.doseMin;
  const max = protocol.doseMax;
  const unit = protocol.doseUnit || 'mg/kg';
  if (min == null && max == null) return 'Dose à compléter';
  if (min != null && max != null && Number(min) !== Number(max)) return `${numberFr(min)} à ${numberFr(max)} ${unit}`;
  return `${numberFr(min ?? max)} ${unit}`;
}

function showView(name) {
  state.view = name;
  $('#home-view')?.classList.toggle('hidden', name !== 'home');
  $('#category-view')?.classList.toggle('hidden', name !== 'category');
  $('#calculator-view')?.classList.toggle('hidden', name !== 'calculator');
  $$('.bottom-nav__item').forEach((button) => {
    const active = (name === 'calculator' && button.dataset.action === 'calculator') || (name !== 'calculator' && button.dataset.action === 'home');
    button.classList.toggle('is-active', active);
  });
  window.scrollTo({top:0, behavior:'smooth'});
}

function renderCategories() {
  const grid = $('#category-grid');
  if (!grid) return;
  grid.innerHTML = categories().map((category) => {
    const count = drugs().filter((drug) => categoryNames(drug).includes(category.name)).length;
    return `<button type="button" class="category-card ${esc(category.className || '')}" data-category="${esc(category.name)}">
      <span class="category-icon" aria-hidden="true">${esc(category.emoji || '💊')}</span>
      <span class="category-name">${esc(category.name)}</span>
      <span class="category-count">${count} fiche${count === 1 ? '' : 's'}</span>
    </button>`;
  }).join('');
}

function filteredDrugs(category = null) {
  const q = normalize(state.query);
  return drugs().filter((drug) => {
    const terms = [drug.molecule, drug.indications, drug.description, ...(drug.species || []), ...categoryNames(drug), ...protocolsOf(drug).flatMap((p) => [p.title,p.indication,p.route,p.notes])].filter(Boolean).map(normalize).join(' ');
    return (!q || terms.includes(q)) && (!category || categoryNames(drug).includes(category)) && (state.species === 'Toutes' || (drug.species || []).includes(state.species) || protocolsOf(drug).some((p) => protocolSpecies(p, drug).includes(state.species)));
  }).sort((a,b) => normalize(a.molecule).localeCompare(normalize(b.molecule),'fr'));
}

function drugCard(drug) {
  const cat = categoryInfo(categoryNames(drug)[0]);
  const routes = protocolsOf(drug).map((p) => p.route || '').join(' ');
  const hasInj = /inject|iv|im|sc|io/i.test(routes);
  const hasOral = /oral|\bpo\b/i.test(routes);
  return `<button type="button" class="drug-card" data-drug-id="${esc(drug.id)}">
    <span class="drug-card-main"><span class="drug-card-title-row"><span class="drug-card-emoji" aria-hidden="true">${esc(cat.emoji || '💊')}</span><span><strong class="drug-card-title">${esc(drug.molecule || 'Molécule')}</strong></span></span>
    <span class="drug-card-separator"></span><span class="drug-card-footer"><span class="badge-list">${(drug.species || []).map((s) => `<span class="species-badge">${emojiForSpecies(s)} ${esc(s)}</span>`).join('')}</span><span class="route-badges">${hasInj?'<span class="route-badge route-injectable">💉 Injectable</span>':''}${hasOral?'<span class="route-badge route-oral">💊 Voie orale</span>':''}</span></span></span><span class="drug-card-arrow" aria-hidden="true">›</span></button>`;
}

function renderList(list, entries) {
  if (!list) return;
  list.innerHTML = entries.length ? entries.map(drugCard).join('') : '<p class="empty-state">Aucune molécule trouvée.</p>';
  list.querySelectorAll('[data-drug-id]').forEach((button) => button.addEventListener('click', () => openDrug(button.dataset.drugId)));
}

function renderSearch() {
  const q = state.query;
  const results = $('#home-results');
  const categoriesSection = $('#categories-section');
  const hasFilter = !!q || state.species !== 'Toutes';
  results?.classList.toggle('hidden', !hasFilter);
  categoriesSection?.classList.toggle('hidden', hasFilter);
  if (hasFilter) {
    const found = filteredDrugs();
    $('#results-title').textContent = q ? `Recherche : « ${q} »` : `Molécules — ${state.species}`;
    renderList($('#results-list'), found);
  }
  $('#clear-search')?.classList.toggle('hidden', !q);
  $$('.filter-chip').forEach((b) => b.classList.toggle('is-active', b.dataset.species === state.species));
}

function openCategory(name) {
  state.category = name;
  const info = categoryInfo(name);
  const results = filteredDrugs(name);
  $('#category-title').textContent = name;
  $('#category-emoji').textContent = info.emoji || '💊';
  $('#category-count').textContent = String(results.length);
  renderList($('#category-drugs-list'), results);
  showView('category');
}

function infoCard(emoji, title, content, className = '') {
  if (!content) return '';
  return `<section class="info-card ${className}"><div class="info-card-heading"><span class="info-card-emoji" aria-hidden="true">${esc(emoji)}</span><h3>${esc(title)}</h3></div><div class="info-card-content">${textHtml(content)}</div></section>`;
}
function protocolCard(protocol, drug, index) {
  const route = protocol.route || protocol.administration || '';
  const species = protocolSpecies(protocol, drug);
  const emoji = protocol.emoji || (/oral|\bpo\b/i.test(route) ? '💊' : '💉');
  return `<section class="protocol-card ${/oral|\bpo\b/i.test(route)?'protocol-oral':'protocol-injectable'}"><div class="protocol-heading"><span class="protocol-emoji" aria-hidden="true">${esc(emoji)}</span><div><h3>${esc(protocolName(protocol))}</h3><div class="protocol-meta">${route?`<span>${esc(route)}</span>`:''}${species.length?`<span>${species.map((s)=>`${emojiForSpecies(s)} ${esc(s)}`).join(' · ')}</span>`:''}</div></div></div><div class="protocol-grid"><div><span class="protocol-label">Dose</span><strong>${esc(doseLabel(protocol))}</strong></div>${protocol.frequency?`<div><span class="protocol-label">Fréquence</span><strong>${textHtml(protocol.frequency)}</strong></div>`:''}${protocol.duration?`<div><span class="protocol-label">Durée</span><strong>${textHtml(protocol.duration)}</strong></div>`:''}</div>${protocol.indication?`<p class="protocol-indication">${textHtml(protocol.indication)}</p>`:''}${protocol.notes?`<p class="protocol-notes">📝 ${textHtml(protocol.notes)}</p>`:''}<button type="button" class="protocol-calculate-button" data-index="${index}" data-drug="${esc(drug.id)}">Calculer cette dose</button></section>`;
}
function openDrug(id) {
  const drug = drugs().find((item) => item.id === id);
  if (!drug) return;
  state.drug = drug;
  const cat = categoryInfo(categoryNames(drug)[0]);
  const protocols = protocolsOf(drug);
  $('#drug-detail-content').innerHTML = `<div class="drug-detail-header"><div class="detail-category-badge">${esc(cat.emoji || '💊')} ${esc(categoryNames(drug)[0] || 'Médicament')}</div><h2 class="drug-detail-title">${esc(drug.molecule || 'Molécule')}</h2><div class="detail-species-list">${(drug.species || []).map((s)=>`<span class="species-large-badge">${emojiForSpecies(s)} ${esc(s)}</span>`).join('')}</div></div>${protocols.length?`<div class="protocols-list">${protocols.map((p,i)=>protocolCard(p,drug,i)).join('')}</div>`:''}${infoCard('📋','Indications / utilisation',drug.indications || drug.description)}${infoCard('⚠️','Contre-indications',drug.contraindications,'info-card-warning')}${infoCard('🔎','Précautions',drug.precautions)}${infoCard('🔗','Interactions',drug.interactions)}${infoCard('📝','Notes',drug.notes)}${infoCard('📚','Références',drug.references)}`;
  $('#drug-modal')?.classList.remove('hidden');
  document.body.classList.add('modal-open');
  $$('.protocol-calculate-button').forEach((button) => button.addEventListener('click', () => {
    const selected = protocols[Number(button.dataset.index)];
    state.drug = drug;
    state.protocol = selected;
    state.calculatorSpecies = protocolSpecies(selected, drug)[0] || (drug.species || [])[0] || '';
    state.calculatorProtocolId = selected?.id || '';
    closeModal();
    showView('calculator');
    renderCalculator();
  }));
}
function closeModal() { $('#drug-modal')?.classList.add('hidden'); document.body.classList.remove('modal-open'); }

function eligibleProtocols(drug, species) {
  return protocolsOf(drug).filter((p) => (!species || protocolSpecies(p,drug).length === 0 || protocolSpecies(p,drug).includes(species)) && p.calculatorEnabled !== false && Number.isFinite(Number(p.doseMin)));
}
function setOptions(select, placeholder, items, selected = '') {
  if (!select) return;
  select.innerHTML = `<option value="">${placeholder}</option>` + items.map((item) => `<option value="${esc(item.value)}">${esc(item.label)}</option>`).join('');
  select.value = selected;
}
function renderCalculator() {
  const drugSelect = $('#calculator-drug');
  const speciesSelect = $('#calculator-species');
  const protocolSelect = $('#calculator-protocol');
  const sorted = [...drugs()].sort((a,b)=>normalize(a.molecule).localeCompare(normalize(b.molecule),'fr'));
  setOptions(drugSelect,'Choisir une molécule',sorted.map((d)=>({value:d.id,label:d.molecule})),state.drug?.id || '');
  const drug = state.drug || sorted.find((d)=>d.id === drugSelect?.value);
  if (!drug) { setOptions(speciesSelect,'Choisir une espèce',[]); setOptions(protocolSelect,'Choisir un protocole',[]); state.protocol=null; updateResult(); return; }
  const species = [...new Set(protocolsOf(drug).flatMap((p)=>protocolSpecies(p,drug)))];
  setOptions(speciesSelect,'Choisir une espèce',species.map((s)=>({value:s,label:`${emojiForSpecies(s)} ${s}`})),state.calculatorSpecies);
  const chosenSpecies = state.calculatorSpecies || species[0] || '';
  const options = eligibleProtocols(drug,chosenSpecies);
  setOptions(protocolSelect,'Choisir un protocole',options.map((p,i)=>({value:p.id || String(i),label:`${protocolName(p)} — ${doseLabel(p)}`})),state.calculatorProtocolId);
  state.protocol = state.protocol || options.find((p)=>String(p.id)===String(state.calculatorProtocolId)) || null;
  const summary = $('#calculator-summary');
  if (summary) summary.textContent = state.protocol ? `${drug.molecule} · ${chosenSpecies} · ${protocolName(state.protocol)} · ${doseLabel(state.protocol)}` : 'Sélectionnez une molécule, une espèce et un protocole.';
  updateResult();
}
function updateResult() {
  const weightRaw = $('#calculator-weight')?.value || '';
  const weight = Number.parseFloat(weightRaw.replace(',','.'));
  const protocol = state.protocol;
  const resultValue = $('#result-value');
  const resultUnit = $('#result-unit');
  const detail = $('#result-detail');
  if (!protocol || !Number.isFinite(weight) || weight <= 0 || !Number.isFinite(Number(protocol.doseMin))) {
    if(resultValue) resultValue.textContent='—';
    if(resultUnit) resultUnit.textContent='mg';
    if(detail) detail.textContent='Sélectionnez un protocole et saisissez un poids positif.';
    return;
  }
  const low = weight * Number(protocol.doseMin);
  const high = weight * Number(protocol.doseMax ?? protocol.doseMin);
  if(resultValue) resultValue.textContent = low === high ? numberFr(low) : `${numberFr(low)} à ${numberFr(high)}`;
  if(resultUnit) resultUnit.textContent='mg';
  if(detail) detail.textContent=`Dose totale par administration · ${numberFr(weight)} kg × ${doseLabel(protocol)}.`;
}

function bindEvents() {
  $('#search-input')?.addEventListener('input',(event)=>{state.query=event.target.value;renderSearch();});
  $('#clear-search')?.addEventListener('click',()=>{state.query='';$('#search-input').value='';renderSearch();$('#search-input').focus();});
  $$('.filter-chip').forEach((button)=>button.addEventListener('click',()=>{state.species=button.dataset.species;renderSearch();}));
  $('#category-grid')?.addEventListener('click',(event)=>{const button=event.target.closest('[data-category]');if(button)openCategory(button.dataset.category);});
  $('[data-action="all-drugs"]')?.addEventListener('click',()=>{state.query='';state.species='Toutes';$('#search-input').value='';renderSearch();$('#results-title').textContent='Toutes les molécules';renderList($('#results-list'),drugs());});
  $$('[data-action="home"]').forEach((button)=>button.addEventListener('click',()=>{closeModal();showView('home');}));
  $$('[data-action="calculator"]').forEach((button)=>button.addEventListener('click',()=>{showView('calculator');renderCalculator();}));
  $$('[data-action="close-modal"]').forEach((button)=>button.addEventListener('click',closeModal));
  $('#calculator-drug')?.addEventListener('change',(event)=>{state.drug=drugs().find((d)=>d.id===event.target.value)||null;state.protocol=null;state.calculatorSpecies='';state.calculatorProtocolId='';renderCalculator();});
  $('#calculator-species')?.addEventListener('change',(event)=>{state.calculatorSpecies=event.target.value;state.protocol=null;state.calculatorProtocolId='';renderCalculator();});
  $('#calculator-protocol')?.addEventListener('change',(event)=>{const options=eligibleProtocols(state.drug,state.calculatorSpecies);state.calculatorProtocolId=event.target.value;state.protocol=options.find((p,i)=>String(p.id||i)===event.target.value)||null;$('#calculator-summary').textContent=state.protocol?`${state.drug.molecule} · ${state.calculatorSpecies} · ${protocolName(state.protocol)} · ${doseLabel(state.protocol)}`:'Sélectionnez un protocole.';updateResult();});
  $('#calculator-weight')?.addEventListener('input',updateResult);
  document.addEventListener('keydown',(event)=>{if(event.key==='Escape')closeModal();});
}

function init() {
  renderCategories();
  bindEvents();
  renderSearch();
  renderCalculator();
}
document.addEventListener('DOMContentLoaded',init);

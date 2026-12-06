/*
 * VétoPoso — app.js
 *
 * Ce fichier contient le fonctionnement de l'application :
 * recherche, filtres, catégories, fiches plein écran et calculateur en mg.
 *
 * Il fonctionne avec :
 * - index.html
 * - style.css
 * - medicaments.js
 *
 * Les données cliniques doivent être renseignées uniquement dans medicaments.js.
 */

'use strict';

const state = {
  activeSpecies: 'Toutes',
  activeCategory: null,
  search: '',
  selectedDrug: null,
  selectedProtocol: null,
  calculatorSpecies: '',
  calculatorProtocol: '',
  calculatorWeight: ''
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

function getDrugs() {
  if (typeof DRUGS === 'undefined' || !Array.isArray(DRUGS)) return [];
  return DRUGS;
}

function getCategories() {
  if (typeof CATEGORIES_CONFIG !== 'undefined' && Array.isArray(CATEGORIES_CONFIG)) {
    return CATEGORIES_CONFIG;
  }

  const names = [...new Set(getDrugs().flatMap(drug => drug.categories || []))];
  return names.map(name => ({ name, emoji: '💊', color: 'category-default' }));
}

function normalize(value = '') {
  return String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function formatNumber(value) {
  return new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 3
  }).format(value);
}

function formatText(value = '') {
  return escapeHtml(value).replaceAll('\n', '<br>');
}

function speciesEmoji(species) {
  const map = {
    Chien: '🐕',
    Chat: '🐈',
    NAC: '🐇',
    Équin: '🐎',
    Bovin: '🐄',
    Ovin: '🐑',
    Caprin: '🐐',
    Porcin: '🐖'
  };
  return map[species] || '🐾';
}

function categoryInfo(categoryName) {
  return getCategories().find(category => category.name === categoryName) || {
    name: categoryName,
    emoji: '💊',
    color: 'category-default'
  };
}

function drugCategories(drug) {
  if (Array.isArray(drug.categories)) return drug.categories;
  if (drug.category) return [drug.category];
  return [];
}

function drugProtocols(drug) {
  return Array.isArray(drug.protocols) ? drug.protocols : [];
}

function protocolSpecies(protocol, drug) {
  if (Array.isArray(protocol.species) && protocol.species.length) return protocol.species;
  if (Array.isArray(drug.species)) return drug.species;
  return [];
}

function getProtocolDoseText(protocol) {
  if (protocol.doseText) return protocol.doseText;

  const min = protocol.doseMin;
  const max = protocol.doseMax;
  const unit = protocol.doseUnit || 'mg/kg';

  if (min == null && max == null) return 'Dose à compléter';
  if (min != null && max != null && Number(min) !== Number(max)) {
    return `${formatNumber(min)} à ${formatNumber(max)} ${unit}`;
  }
  return `${formatNumber(min ?? max)} ${unit}`;
}

function getProtocolTitle(protocol) {
  return protocol.title || protocol.indication || 'Protocole de posologie';
}

function getFilteredDrugs() {
  const query = normalize(state.search);

  return getDrugs()
    .filter(drug => {
      const categories = drugCategories(drug);
      const species = Array.isArray(drug.species) ? drug.species : [];
      const protocols = drugProtocols(drug);

      const searchable = [
        drug.molecule,
        drug.description,
        drug.indications,
        ...categories,
        ...species,
        ...protocols.flatMap(protocol => [
          protocol.title,
          protocol.indication,
          protocol.route,
          protocol.notes
        ])
      ].filter(Boolean).map(normalize).join(' ');

      const matchesSearch = !query || searchable.includes(query);
      const matchesCategory = !state.activeCategory || categories.includes(state.activeCategory);
      const matchesSpecies = state.activeSpecies === 'Toutes' ||
        species.includes(state.activeSpecies) ||
        protocols.some(protocol => protocolSpecies(protocol, drug).includes(state.activeSpecies));

      return matchesSearch && matchesCategory && matchesSpecies;
    })
    .sort((a, b) => normalize(a.molecule).localeCompare(normalize(b.molecule), 'fr'));
}

function renderCategoryGrid() {
  const container = $('#category-grid');
  if (!container) return;

  container.innerHTML = getCategories().map(category => {
    const count = getDrugs().filter(drug => drugCategories(drug).includes(category.name)).length;
    const colorClass = category.color || 'category-default';

    return `
      <button class="category-card ${escapeHtml(colorClass)}" data-category="${escapeHtml(category.name)}" type="button">
        <span class="category-icon" aria-hidden="true">${escapeHtml(category.emoji || '💊')}</span>
        <span class="category-name">${escapeHtml(category.name)}</span>
        <span class="category-count">${count} fiche${count > 1 ? 's' : ''}</span>
      </button>
    `;
  }).join('');

  $$('.category-card').forEach(button => {
    button.addEventListener('click', () => {
      state.activeCategory = button.dataset.category;
      renderResultsView();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

function renderSpeciesFilters() {
  const container = $('#species-filters');
  if (!container) return;

  const species = ['Toutes', ...new Set(getDrugs().flatMap(drug => drug.species || []))];
  container.innerHTML = species.map(item => `
    <button type="button" class="species-chip ${item === state.activeSpecies ? 'active' : ''}" data-species="${escapeHtml(item)}">
      ${item === 'Toutes' ? '🐾' : speciesEmoji(item)} ${escapeHtml(item)}
    </button>
  `).join('');

  $$('.species-chip').forEach(button => {
    button.addEventListener('click', () => {
      state.activeSpecies = button.dataset.species;
      renderSpeciesFilters();
      renderResultsView();
    });
  });
}

function drugCard(drug) {
  const categories = drugCategories(drug);
  const category = categoryInfo(categories[0]);
  const species = drug.species || [];
  const protocols = drugProtocols(drug);
  const hasInjectable = protocols.some(protocol => /inject|iv|im|sc|io/i.test(protocol.route || ''));
  const hasOral = protocols.some(protocol => /oral|po/i.test(protocol.route || ''));

  return `
    <button type="button" class="drug-card" data-drug-id="${escapeHtml(drug.id)}">
      <span class="drug-card-main">
        <span class="drug-card-title-row">
          <span class="drug-card-emoji" aria-hidden="true">${escapeHtml(category.emoji || '💊')}</span>
          <span>
            <strong class="drug-card-title">${escapeHtml(drug.molecule || 'Molécule sans nom')}</strong>
            ${categories.length ? `<span class="drug-card-category">${escapeHtml(categories.join(' · '))}</span>` : ''}
          </span>
        </span>
        <span class="drug-card-separator"></span>
        <span class="drug-card-footer">
          <span class="badge-list">
            ${species.map(item => `<span class="species-badge">${speciesEmoji(item)} ${escapeHtml(item)}</span>`).join('')}
          </span>
          <span class="route-badges">
            ${hasInjectable ? '<span class="route-badge route-injectable">💉 Injectable</span>' : ''}
            ${hasOral ? '<span class="route-badge route-oral">💊 Voie orale</span>' : ''}
          </span>
        </span>
      </span>
      <span class="drug-card-arrow" aria-hidden="true">›</span>
    </button>
  `;
}

function renderResultsView() {
  const categoriesView = $('#categories-view');
  const resultsView = $('#results-view');
  const list = $('#drugs-list');
  const title = $('#results-title');
  const count = $('#results-count');
  const backButton = $('#back-to-categories-btn');

  if (!categoriesView || !resultsView || !list) return;

  const hasFilter = Boolean(state.search || state.activeCategory || state.activeSpecies !== 'Toutes');

  if (!hasFilter) {
    categoriesView.classList.remove('hidden');
    resultsView.classList.add('hidden');
    renderCategoryGrid();
    return;
  }

  const drugs = getFilteredDrugs();
  categoriesView.classList.add('hidden');
  resultsView.classList.remove('hidden');

  if (title) {
    if (state.search) title.textContent = `🔎 Recherche : « ${state.search} »`;
    else if (state.activeCategory) title.textContent = `${categoryInfo(state.activeCategory).emoji || '💊'} ${state.activeCategory}`;
    else title.textContent = `${speciesEmoji(state.activeSpecies)} Médicaments — ${state.activeSpecies}`;
  }

  if (count) count.textContent = String(drugs.length);
  if (backButton) backButton.classList.remove('hidden');

  list.innerHTML = drugs.length
    ? drugs.map(drugCard).join('')
    : `<div class="empty-state"><span class="empty-state-emoji">🔎</span><strong>Aucun médicament trouvé</strong><span>Modifie la recherche ou les filtres.</span></div>`;

  $$('.drug-card').forEach(card => {
    card.addEventListener('click', () => openDrug(card.dataset.drugId));
  });
}

function sectionCard({ emoji, title, content, className = '' }) {
  if (!content) return '';
  return `
    <section class="info-card ${className}">
      <div class="info-card-heading">
        <span class="info-card-emoji" aria-hidden="true">${escapeHtml(emoji)}</span>
        <h3>${escapeHtml(title)}</h3>
      </div>
      <div class="info-card-content">${formatText(content)}</div>
    </section>
  `;
}

function protocolCard(protocol, drug) {
  const species = protocolSpecies(protocol, drug);
  const doseText = getProtocolDoseText(protocol);
  const route = protocol.route || protocol.administration || '';
  const protocolEmoji = protocol.emoji || (route.match(/oral|po/i) ? '💊' : '💉');

  return `
    <section class="protocol-card ${/oral|po/i.test(route) ? 'protocol-oral' : 'protocol-injectable'}">
      <div class="protocol-heading">
        <span class="protocol-emoji" aria-hidden="true">${escapeHtml(protocolEmoji)}</span>
        <div>
          <h3>${escapeHtml(getProtocolTitle(protocol))}</h3>
          <div class="protocol-meta">
            ${route ? `<span>${escapeHtml(route)}</span>` : ''}
            ${species.length ? `<span>${species.map(item => `${speciesEmoji(item)} ${escapeHtml(item)}`).join(' · ')}</span>` : ''}
          </div>
        </div>
      </div>
      <div class="protocol-grid">
        <div><span class="protocol-label">Dose</span><strong>${escapeHtml(doseText)}</strong></div>
        ${protocol.frequency ? `<div><span class="protocol-label">Fréquence</span><strong>${formatText(protocol.frequency)}</strong></div>` : ''}
        ${protocol.duration ? `<div><span class="protocol-label">Durée</span><strong>${formatText(protocol.duration)}</strong></div>` : ''}
      </div>
      ${protocol.indication && protocol.indication !== getProtocolTitle(protocol) ? `<p class="protocol-indication"><strong>Indication :</strong> ${formatText(protocol.indication)}</p>` : ''}
      ${protocol.notes ? `<p class="protocol-notes"><strong>📝 Notes :</strong> ${formatText(protocol.notes)}</p>` : ''}
      <button type="button" class="protocol-calculate-button" data-protocol-id="${escapeHtml(protocol.id || '')}" data-drug-id="${escapeHtml(drug.id)}">Calculer cette dose</button>
    </section>
  `;
}

function openDrug(drugId) {
  const drug = getDrugs().find(item => item.id === drugId);
  const modal = $('#drug-detail-modal');
  const content = $('#drug-detail-content');
  if (!drug || !modal || !content) return;

  state.selectedDrug = drug;
  const categories = drugCategories(drug);
  const category = categoryInfo(categories[0]);
  const species = drug.species || [];
  const protocols = drugProtocols(drug);

  content.innerHTML = `
    <div class="drug-detail-header">
      <div class="detail-category-badge">${escapeHtml(category.emoji || '💊')} ${escapeHtml(categories[0] || 'Médicament')}</div>
      <h2 class="drug-detail-title">${escapeHtml(drug.molecule || 'Molécule sans nom')}</h2>
      ${species.length ? `<div class="detail-species-list">${species.map(item => `<span class="species-large-badge">${speciesEmoji(item)} ${escapeHtml(item)}</span>`).join('')}</div>` : ''}
    </div>

    ${protocols.length ? `<div class="protocols-list">${protocols.map(protocol => protocolCard(protocol, drug)).join('')}</div>` : ''}

    ${sectionCard({ emoji: '📋', title: 'Indications / utilisation', content: drug.indications || drug.description })}
    ${sectionCard({ emoji: drug.frequencyEmoji || '⏱️', title: 'Fréquence générale', content: drug.frequency })}
    ${sectionCard({ emoji: '⚠️', title: 'Contre-indications', content: drug.contraindications, className: 'info-card-warning' })}
    ${sectionCard({ emoji: '🔎', title: 'Précautions', content: drug.precautions })}
    ${sectionCard({ emoji: '🔗', title: 'Interactions', content: drug.interactions })}
    ${sectionCard({ emoji: '📝', title: 'Notes personnelles', content: drug.notes })}
    ${sectionCard({ emoji: '📚', title: 'Références', content: drug.references })}
  `;

  modal.classList.remove('hidden');
  document.body.classList.add('modal-open');

  $$('.protocol-calculate-button').forEach(button => {
    button.addEventListener('click', () => {
      const selectedProtocol = protocols.find(protocol => String(protocol.id) === String(button.dataset.protocolId)) || protocols[0];
      openCalculator(drug, selectedProtocol);
    });
  });
}

function closeDrug() {
  const modal = $('#drug-detail-modal');
  if (modal) modal.classList.add('hidden');
  document.body.classList.remove('modal-open');
}

function openCalculator(drug = null, protocol = null) {
  closeDrug();
  const calculatorTab = $('#tab-calculator');
  const searchTab = $('#tab-search');
  if (calculatorTab && searchTab) {
    calculatorTab.classList.remove('hidden');
    searchTab.classList.add('hidden');
  }

  $$('.nav-btn').forEach(button => button.classList.remove('active'));
  $('#nav-calculator')?.classList.add('active');

  state.selectedDrug = drug || state.selectedDrug;
  state.selectedProtocol = protocol || state.selectedProtocol;
  renderCalculator();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderCalculator() {
  const drugSelect = $('#calc-drug-select');
  const speciesSelect = $('#calc-species-select');
  const protocolSelect = $('#calc-protocol-select');
  const doseDisplay = $('#calc-dose-display');

  if (!drugSelect) return;

  const drugs = getDrugs().sort((a, b) => normalize(a.molecule).localeCompare(normalize(b.molecule), 'fr'));
  drugSelect.innerHTML = `<option value="">Choisir une molécule</option>` + drugs.map(drug => `
    <option value="${escapeHtml(drug.id)}" ${state.selectedDrug?.id === drug.id ? 'selected' : ''}>${escapeHtml(drug.molecule)}</option>
  `).join('');

  const drug = state.selectedDrug || drugs.find(item => item.id === drugSelect.value);
  if (!drug) {
    if (speciesSelect) speciesSelect.innerHTML = '<option value="">Choisir une espèce</option>';
    if (protocolSelect) protocolSelect.innerHTML = '<option value="">Choisir un protocole</option>';
    if (doseDisplay) doseDisplay.textContent = 'Sélectionne une molécule, une espèce et un protocole.';
    clearCalculationResult();
    return;
  }

  const species = [...new Set(drug.species || drugProtocols(drug).flatMap(protocol => protocolSpecies(protocol, drug)))];
  if (speciesSelect) {
    speciesSelect.innerHTML = '<option value="">Choisir une espèce</option>' + species.map(item => `
      <option value="${escapeHtml(item)}" ${state.calculatorSpecies === item ? 'selected' : ''}>${speciesEmoji(item)} ${escapeHtml(item)}</option>
    `).join('');
  }

  const selectedSpecies = state.calculatorSpecies || species[0] || '';
  const protocols = drugProtocols(drug).filter(protocol => {
    return !selectedSpecies || protocolSpecies(protocol, drug).length === 0 || protocolSpecies(protocol, drug).includes(selectedSpecies);
  });

  if (protocolSelect) {
    protocolSelect.innerHTML = '<option value="">Choisir un protocole</option>' + protocols.map((protocol, index) => `
      <option value="${escapeHtml(protocol.id || index)}" ${state.selectedProtocol?.id === protocol.id || state.calculatorProtocol === String(protocol.id || index) ? 'selected' : ''}>
        ${escapeHtml(getProtocolTitle(protocol))} — ${escapeHtml(getProtocolDoseText(protocol))}
      </option>
    `).join('');
  }

  const selectedProtocol = state.selectedProtocol || protocols.find((protocol, index) => String(protocol.id || index) === String(state.calculatorProtocol));
  if (selectedProtocol) {
    state.selectedProtocol = selectedProtocol;
    if (doseDisplay) doseDisplay.textContent = `Dose préremplie : ${getProtocolDoseText(selectedProtocol)}`;
  } else if (doseDisplay) {
    doseDisplay.textContent = 'Choisis un protocole pour afficher la dose.';
  }

  calculateDose();
}

function calculateDose() {
  const weightInput = $('#calc-weight');
  const result = $('#calc-result');
  const detail = $('#calc-result-detail');
  const warning = $('#calc-warning');

  if (!weightInput || !result) return;

  const weight = Number.parseFloat(String(weightInput.value).replace(',', '.'));
  const protocol = state.selectedProtocol;
  const doseMin = Number(protocol?.doseMin);
  const doseMax = Number(protocol?.doseMax ?? protocol?.doseMin);

  if (!Number.isFinite(weight) || weight <= 0 || !protocol || !Number.isFinite(doseMin)) {
    result.textContent = '— mg';
    if (detail) detail.textContent = 'Saisis un poids positif et sélectionne un protocole.';
    warning?.classList.add('hidden');
    return;
  }

  const totalMin = weight * doseMin;
  const totalMax = Number.isFinite(doseMax) ? weight * doseMax : totalMin;
  const isRange = totalMax !== totalMin;

  result.textContent = isRange
    ? `${formatNumber(totalMin)} à ${formatNumber(totalMax)} mg`
    : `${formatNumber(totalMin)} mg`;

  if (detail) {
    detail.textContent = `Calcul : ${formatNumber(weight)} kg × ${getProtocolDoseText(protocol)} = dose totale par administration.`;
  }

  if (warning) {
    const minReasonableWeight = Number(protocol.minWeight);
    const maxReasonableWeight = Number(protocol.maxWeight);
    const messages = [];
    if (Number.isFinite(minReasonableWeight) && weight < minReasonableWeight) messages.push(`Poids inférieur au minimum renseigné (${formatNumber(minReasonableWeight)} kg).`);
    if (Number.isFinite(maxReasonableWeight) && weight > maxReasonableWeight) messages.push(`Poids supérieur au maximum renseigné (${formatNumber(maxReasonableWeight)} kg).`);
    warning.textContent = messages.join(' ');
    warning.classList.toggle('hidden', messages.length === 0);
  }
}

function clearCalculationResult() {
  const result = $('#calc-result');
  const detail = $('#calc-result-detail');
  if (result) result.textContent = '— mg';
  if (detail) detail.textContent = 'Sélectionne un protocole pour commencer.';
}

function resetFilters() {
  state.activeCategory = null;
  state.activeSpecies = 'Toutes';
  state.search = '';
  const search = $('#search-input');
  if (search) search.value = '';
  renderSpeciesFilters();
  renderResultsView();
}

function switchTab(tabName) {
  const searchTab = $('#tab-search');
  const calculatorTab = $('#tab-calculator');
  if (!searchTab || !calculatorTab) return;

  const isCalculator = tabName === 'calculator';
  searchTab.classList.toggle('hidden', isCalculator);
  calculatorTab.classList.toggle('hidden', !isCalculator);
  $('#nav-search')?.classList.toggle('active', !isCalculator);
  $('#nav-calculator')?.classList.toggle('active', isCalculator);

  if (isCalculator) renderCalculator();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function bindEvents() {
  $('#search-input')?.addEventListener('input', event => {
    state.search = event.target.value;
    state.activeCategory = null;
    renderResultsView();
  });

  $('#clear-search-btn')?.addEventListener('click', () => {
    state.search = '';
    const input = $('#search-input');
    if (input) {
      input.value = '';
      input.focus();
    }
    renderResultsView();
  });

  $('#back-to-categories-btn')?.addEventListener('click', resetFilters);
  $('#close-drug-modal')?.addEventListener('click', closeDrug);
  $('#nav-search')?.addEventListener('click', () => switchTab('search'));
  $('#nav-calculator')?.addEventListener('click', () => switchTab('calculator'));

  $('#calc-drug-select')?.addEventListener('change', event => {
    state.selectedDrug = getDrugs().find(drug => drug.id === event.target.value) || null;
    state.selectedProtocol = null;
    state.calculatorSpecies = '';
    state.calculatorProtocol = '';
    renderCalculator();
  });

  $('#calc-species-select')?.addEventListener('change', event => {
    state.calculatorSpecies = event.target.value;
    state.selectedProtocol = null;
    state.calculatorProtocol = '';
    renderCalculator();
  });

  $('#calc-protocol-select')?.addEventListener('change', event => {
    state.calculatorProtocol = event.target.value;
    const drug = state.selectedDrug;
    const protocols = drug ? drugProtocols(drug) : [];
    state.selectedProtocol = protocols.find((protocol, index) => String(protocol.id || index) === String(event.target.value)) || null;
    renderCalculator();
  });

  $('#calc-weight')?.addEventListener('input', event => {
    state.calculatorWeight = event.target.value;
    calculateDose();
  });

  $('#drug-detail-modal')?.addEventListener('click', event => {
    if (event.target.id === 'drug-detail-modal') closeDrug();
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeDrug();
  });
}

function init() {
  renderSpeciesFilters();
  renderCategoryGrid();
  renderResultsView();
  bindEvents();
  renderCalculator();
}

document.addEventListener('DOMContentLoaded', init);

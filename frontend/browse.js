document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('catalog-search-form');
  const results = document.getElementById('catalog-results');
  const details = document.getElementById('catalog-details');
  const resultCount = document.getElementById('result-count');
  const statsBlock = document.getElementById('catalog-stats');
  const statsStatus = document.getElementById('stats-status');
  const casesCount = document.getElementById('stat-cases');
  const actsCount = document.getElementById('stat-acts');
  let activeSearch = null;
  let resultsRequestId = 0;
  let detailsRequestId = 0;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    closeDetails();
    const yearValue = form.elements.year.value;
    activeSearch = {
      q: form.elements.q.value,
      kind: form.elements.kind.value,
      year: yearValue === '' ? '' : Number(yearValue),
    };
    searchRecords(activeSearch);
  });

  form.addEventListener('reset', () => {
    window.setTimeout(() => {
      activeSearch = null;
      closeDetails();
      loadDocuments();
    }, 0);
  });

  results.addEventListener('click', (event) => {
    const button = event.target instanceof Element
      ? event.target.closest('[data-document-id], [data-retry-results]')
      : null;
    if (!button) return;

    if (button.hasAttribute('data-retry-results')) {
      if (activeSearch) searchRecords(activeSearch);
      else loadDocuments();
      return;
    }

    loadDetails(button.dataset.documentId);
  });

  details.addEventListener('click', (event) => {
    const button = event.target instanceof Element
      ? event.target.closest('[data-close-details], [data-retry-document]')
      : null;
    if (!button) return;

    if (button.hasAttribute('data-close-details')) {
      closeDetails();
    } else {
      loadDetails(button.dataset.retryDocument);
    }
  });

  statsStatus.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('[data-retry-stats]')) {
      loadStats();
    }
  });

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    })[character]);
  }

  function renderRecords(records) {
    resultCount.textContent = `${records.length} FAKE / DEMO record${records.length === 1 ? '' : 's'}`;
    if (!records.length) {
      results.innerHTML = '<div class="catalog-state">No matching demo records. Try different filters.</div>';
      return;
    }

    results.innerHTML = `
      <div class="catalog-results-grid">
        ${records.map((record) => {
          const kindLabel = record.kind === 'act' ? 'Act' : 'Case';
          const yearLabel = record.year > 0 ? `Year ${record.year}` : 'Demo placeholder year';
          const snippet = record.snippet || 'FAKE DATA: placeholder only; no legal document content is provided.';
          return `
            <article class="catalog-record">
              <div class="catalog-record-meta">
                <span class="catalog-kind">${kindLabel}</span>
                <span class="catalog-fake-label">FAKE / DEMO</span>
              </div>
              <h3>${escapeHtml(record.title)}</h3>
              <p>${escapeHtml(snippet)}</p>
              <div class="catalog-record-footer">
                <span>${yearLabel}</span>
                <button class="btn btn-outline btn-sm" type="button" data-document-id="${escapeHtml(record.id)}">
                  View demo details
                </button>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;
  }

  async function loadRecords(fetchRecords) {
    const requestId = ++resultsRequestId;
    results.setAttribute('aria-busy', 'true');
    resultCount.textContent = '';
    results.innerHTML = '<div class="catalog-state">Loading FAKE / DEMO records…</div>';

    try {
      const records = await fetchRecords();
      if (requestId !== resultsRequestId) return;
      renderRecords(records);
    } catch (error) {
      if (requestId !== resultsRequestId) return;
      results.innerHTML = `
        <div class="catalog-state catalog-state-error" role="alert">
          <p>Could not load the catalog: ${escapeHtml(error.message)}</p>
          <button class="btn btn-outline" type="button" data-retry-results>Try again</button>
        </div>
      `;
    } finally {
      if (requestId === resultsRequestId) results.setAttribute('aria-busy', 'false');
    }
  }

  function loadDocuments() {
    return loadRecords(async () => {
      const response = await window.LawGlanceApi.getDocuments();
      return response.documents;
    });
  }

  function searchRecords(filters) {
    return loadRecords(async () => {
      const response = await window.LawGlanceApi.searchDocuments(filters);
      return response.results;
    });
  }

  async function loadStats() {
    statsBlock.setAttribute('aria-busy', 'true');
    statsStatus.textContent = 'Loading demo counts…';

    try {
      const stats = await window.LawGlanceApi.getStats();
      casesCount.textContent = String(stats.cases);
      actsCount.textContent = String(stats.acts);
      statsStatus.textContent = 'Counts represent fake demo records only.';
    } catch (error) {
      statsStatus.innerHTML = `
        <span>Could not load demo counts: ${escapeHtml(error.message)}</span>
        <button class="btn btn-outline btn-sm" type="button" data-retry-stats>Retry</button>
      `;
    } finally {
      statsBlock.setAttribute('aria-busy', 'false');
    }
  }

  async function loadDetails(documentId) {
    const requestId = ++detailsRequestId;
    details.hidden = false;
    details.setAttribute('aria-busy', 'true');
    details.innerHTML = '<div class="catalog-state">Loading FAKE / DEMO details…</div>';

    try {
      const record = await window.LawGlanceApi.getDocument(documentId);
      if (requestId !== detailsRequestId) return;
      details.innerHTML = `
        <div class="catalog-detail-card">
          <button class="catalog-detail-close" type="button" data-close-details aria-label="Close details">×</button>
          <p class="eyebrow">FAKE / DEMO record</p>
          <h2>${escapeHtml(record.title)}</h2>
          <dl class="catalog-detail-meta">
            <div><dt>Type</dt><dd>${record.kind === 'act' ? 'Act' : 'Case'}</dd></div>
            <div><dt>Year</dt><dd>${record.year > 0 ? escapeHtml(record.year) : 'Demo placeholder year'}</dd></div>
          </dl>
          <p>${escapeHtml(record.text)}</p>
          <p class="fine-print">No real source URL or legal document is included in this demo.</p>
        </div>
      `;
    } catch (error) {
      if (requestId !== detailsRequestId) return;
      details.innerHTML = `
        <div class="catalog-detail-card catalog-state-error" role="alert">
          <button class="catalog-detail-close" type="button" data-close-details aria-label="Close details">×</button>
          <p>Could not load this record: ${escapeHtml(error.message)}</p>
          <button class="btn btn-outline" type="button" data-retry-document="${escapeHtml(documentId)}">Try again</button>
        </div>
      `;
    } finally {
      if (requestId === detailsRequestId) details.setAttribute('aria-busy', 'false');
    }
  }

  function closeDetails() {
    detailsRequestId += 1;
    details.hidden = true;
    details.innerHTML = '';
    details.removeAttribute('aria-busy');
  }

  loadDocuments();
  loadStats();
});

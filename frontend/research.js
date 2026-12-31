document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('research-search-form');
  const results = document.getElementById('research-results');
  const resultCount = document.getElementById('research-result-count');
  const details = document.getElementById('research-details');
  let activeFilters = null;
  let resultsRequestId = 0;
  let detailsRequestId = 0;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    runSearch(readFilters());
  });

  form.addEventListener('reset', () => {
    window.setTimeout(() => runSearch(readFilters()), 0);
  });

  document.querySelector('.research-suggestions').addEventListener('click', (event) => {
    const button = event.target instanceof Element
      ? event.target.closest('[data-query]')
      : null;
    if (!button) return;
    form.elements.q.value = button.dataset.query;
    runSearch(readFilters());
  });

  results.addEventListener('click', (event) => {
    const button = event.target instanceof Element
      ? event.target.closest('[data-document-id], [data-retry-results]')
      : null;
    if (!button) return;

    if (button.hasAttribute('data-retry-results')) {
      runSearch(activeFilters || readFilters());
      return;
    }
    loadDetails(button.dataset.documentId);
  });

  details.addEventListener('click', (event) => {
    const button = event.target instanceof Element
      ? event.target.closest('[data-close-details], [data-retry-document]')
      : null;
    if (!button) return;

    if (button.hasAttribute('data-close-details')) closeDetails();
    else loadDetails(button.dataset.retryDocument);
  });

  function readFilters() {
    const year = form.elements.year.value;
    return {
      q: form.elements.q.value,
      kind: form.elements.kind.value,
      year: year === '' ? '' : Number(year),
    };
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    })[character]);
  }

  function runSearch(filters) {
    activeFilters = { ...filters };
    closeDetails();
    return loadResults();
  }

  async function loadResults() {
    const requestId = ++resultsRequestId;
    results.setAttribute('aria-busy', 'true');
    resultCount.textContent = '';
    results.innerHTML = '<div class="catalog-state">Loading FAKE / DEMO search results…</div>';

    try {
      const response = await window.LawGlanceApi.searchDocuments(activeFilters);
      if (requestId !== resultsRequestId) return;
      renderResults(response.results);
    } catch (error) {
      if (requestId !== resultsRequestId) return;
      results.innerHTML = `
        <div class="catalog-state catalog-state-error" role="alert">
          <p>Could not run the search: ${escapeHtml(error.message)}</p>
          <button class="btn btn-outline" type="button" data-retry-results>Try again</button>
        </div>
      `;
    } finally {
      if (requestId === resultsRequestId) results.setAttribute('aria-busy', 'false');
    }
  }

  function renderResults(records) {
    resultCount.textContent = `${records.length} FAKE / DEMO result${records.length === 1 ? '' : 's'}`;
    if (!records.length) {
      results.innerHTML = '<div class="catalog-state">No matching demo results. Try other terms or filters.</div>';
      return;
    }

    results.innerHTML = `
      <div class="catalog-results-grid">
        ${records.map((record) => {
          const kindLabel = record.kind === 'act' ? 'Act' : 'Case';
          const yearLabel = record.year > 0 ? `Year ${record.year}` : 'Demo placeholder year';
          return `
            <article class="catalog-record">
              <div class="catalog-record-meta">
                <span class="catalog-kind">${kindLabel}</span>
                <span class="catalog-fake-label">FAKE / DEMO</span>
              </div>
              <h3>${escapeHtml(record.title)}</h3>
              <p>${escapeHtml(record.snippet)}</p>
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

  runSearch(readFilters());
});

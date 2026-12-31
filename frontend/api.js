(() => {
  const API_BASE_URL = 'http://127.0.0.1:8000/api';

  async function requestJson(path, options = {}) {
    let response;
    try {
      response = await fetch(`${API_BASE_URL}${path}`, options);
    } catch (error) {
      throw new Error('Could not reach the API. Start it at http://127.0.0.1:8000.');
    }

    let data;
    try {
      data = await response.json();
    } catch (error) {
      throw new Error('The API returned an unreadable response.');
    }

    if (!response.ok) {
      const message = data && typeof data.error === 'string'
        ? data.error
        : `The API request failed (${response.status}).`;
      throw new Error(message);
    }

    return data;
  }

  function getJson(path) {
    return requestJson(path);
  }

  function askAssistant(question) {
    return requestJson('/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
    });
  }

  function reviewAgreement(file) {
    const formData = new FormData();
    formData.append('document', file);
    return requestJson('/agreements/review', {
      method: 'POST',
      body: formData,
    });
  }

  function registerLawyer(registration) {
    return requestJson('/lawyers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(registration),
    });
  }

  function getDocuments() {
    return getJson('/documents');
  }

  function getStats() {
    return getJson('/stats');
  }

  function getDocument(documentId) {
    return getJson(`/documents/${encodeURIComponent(documentId)}`);
  }

  function searchDocuments({ q = '', kind = '', year = '' } = {}) {
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (kind) params.set('kind', kind);
    if (year !== '' && year !== null && year !== undefined) {
      params.set('year', String(year));
    }

    const query = params.toString();
    return getJson(`/search${query ? `?${query}` : ''}`);
  }

  window.LawGlanceApi = Object.freeze({
    askAssistant,
    getDocument,
    getDocuments,
    getStats,
    registerLawyer,
    reviewAgreement,
    searchDocuments,
  });
})();

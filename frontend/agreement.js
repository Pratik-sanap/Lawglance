document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('agreement-form');
  const fileInput = document.getElementById('agreement-file');
  const fileName = document.getElementById('agreement-file-name');
  const submitButton = document.getElementById('review-agreement');
  const status = document.getElementById('agreement-status');
  const results = document.getElementById('agreement-results');
  let selectedFile = null;
  let requestInProgress = false;
  submitButton.disabled = true;

  fileInput.addEventListener('change', () => {
    selectedFile = fileInput.files[0] || null;
    fileName.textContent = selectedFile ? selectedFile.name : 'No file selected.';
    submitButton.disabled = !selectedFile || !isPdf(selectedFile);
    if (selectedFile && !isPdf(selectedFile)) {
      status.textContent = 'Choose a PDF file to continue.';
      showEmptyState('Choose a PDF file', 'Only PDF files can be sent to the demo API.');
    } else if (selectedFile) {
      status.textContent = 'Ready to request a fake demo review.';
      showEmptyState('Ready for demo review', 'The mock API will not read or store this file.');
    } else {
      status.textContent = 'Select a PDF to begin. The mock response is not legal advice.';
      showEmptyState('No demo review yet', 'Choose a PDF above to request a clearly labelled placeholder response.');
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (requestInProgress) return;
    if (!selectedFile || !isPdf(selectedFile)) {
      status.textContent = 'Choose a PDF file before starting the demo review.';
      fileInput.focus();
      return;
    }
    runReview(selectedFile);
  });

  form.addEventListener('reset', () => {
    window.setTimeout(() => {
      selectedFile = null;
      submitButton.disabled = true;
      fileName.textContent = 'No file selected.';
      status.textContent = 'Select a PDF to begin. The mock response is not legal advice.';
      showEmptyState('No demo review yet', 'Choose a PDF above to request a clearly labelled placeholder response.');
    }, 0);
  });

  results.addEventListener('click', (event) => {
    const retryButton = event.target instanceof Element
      ? event.target.closest('[data-retry-review]')
      : null;
    if (retryButton && selectedFile && !requestInProgress) runReview(selectedFile);
  });

  function isPdf(file) {
    return file.name.toLowerCase().endsWith('.pdf');
  }

  function showEmptyState(headingText, bodyText) {
    results.setAttribute('aria-busy', 'false');
    results.innerHTML = `
      <div class="agreement-state">
        <h3>${headingText}</h3>
        <p>${bodyText}</p>
      </div>
    `;
  }

  function renderFindings(findings) {
    results.setAttribute('aria-busy', 'false');
    if (!findings.length) {
      showEmptyState('No demo findings returned', 'The mock API returned an empty findings list.');
      return;
    }

    results.replaceChildren();
    findings.forEach((finding) => {
      const card = document.createElement('article');
      card.className = 'agreement-finding';

      const header = document.createElement('div');
      header.className = 'agreement-finding-header';

      const fakeLabel = document.createElement('span');
      fakeLabel.className = 'agreement-demo-badge';
      fakeLabel.textContent = 'FAKE / DEMO';

      const severity = document.createElement('span');
      severity.className = 'agreement-severity';
      severity.textContent = `Severity: ${finding.severity}`;
      header.append(fakeLabel, severity);

      const clauseHeading = document.createElement('h3');
      clauseHeading.textContent = 'Clause';
      const clause = document.createElement('p');
      clause.textContent = finding.clause;

      const concernHeading = document.createElement('h3');
      concernHeading.textContent = 'Concern';
      const concern = document.createElement('p');
      concern.textContent = finding.concern;

      card.append(header, clauseHeading, clause, concernHeading, concern);

      if (finding.citations.length) {
        const citations = document.createElement('section');
        citations.className = 'agreement-citations';

        const citationHeading = document.createElement('h3');
        citationHeading.textContent = 'FAKE / DEMO citations';
        citations.append(citationHeading);

        finding.citations.forEach((citation) => {
          const item = document.createElement('div');
          item.className = 'agreement-citation';
          const title = document.createElement('strong');
          title.textContent = citation.title;
          const section = document.createElement('p');
          section.textContent = citation.section;
          const passage = document.createElement('p');
          passage.textContent = citation.passage;
          item.append(title, section, passage);
          citations.append(item);
        });
        card.append(citations);
      }

      results.append(card);
    });
  }

  function showError(error) {
    results.setAttribute('aria-busy', 'false');
    const state = document.createElement('div');
    state.className = 'agreement-state agreement-state-error';
    state.setAttribute('role', 'alert');

    const message = document.createElement('p');
    message.textContent = `Could not review the PDF: ${error.message}`;

    const retryButton = document.createElement('button');
    retryButton.className = 'btn btn-outline';
    retryButton.type = 'button';
    retryButton.dataset.retryReview = '';
    retryButton.textContent = 'Try again';

    state.append(message, retryButton);
    results.replaceChildren(state);
  }

  async function runReview(file) {
    requestInProgress = true;
    submitButton.disabled = true;
    status.textContent = 'Sending the PDF to the local demo API. No real review is performed.';
    results.setAttribute('aria-busy', 'true');
    results.innerHTML = '<div class="agreement-state">Loading FAKE / DEMO review…</div>';

    try {
      const response = await window.LawGlanceApi.reviewAgreement(file);
      renderFindings(response.findings);
      status.textContent = 'Demo response received. It is not legal advice.';
    } catch (error) {
      showError(error);
      status.textContent = 'The request failed. You can retry the demo request.';
    } finally {
      requestInProgress = false;
      submitButton.disabled = !selectedFile || !isPdf(selectedFile);
    }
  }
});

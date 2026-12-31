document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('lawyer-registration-form');
  const fields = document.getElementById('registration-fields');
  const submitButton = document.getElementById('submit-registration');
  const resetButton = form.querySelector('button[type="reset"]');
  const result = document.getElementById('registration-result');
  let lastSubmission = null;
  let requestInProgress = false;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (requestInProgress) return;

    const formData = new FormData(form);
    lastSubmission = Object.fromEntries(
      Array.from(formData.entries(), ([key, value]) => [key, String(value).trim()]),
    );
    submitRegistration(lastSubmission);
  });

  form.addEventListener('input', () => {
    if (requestInProgress) return;
    lastSubmission = null;
    showEmptyState();
  });

  form.addEventListener('reset', () => {
    window.setTimeout(() => {
      lastSubmission = null;
      showEmptyState();
    }, 0);
  });

  result.addEventListener('click', (event) => {
    const retryButton = event.target instanceof Element
      ? event.target.closest('[data-retry-registration]')
      : null;
    if (retryButton && lastSubmission && !requestInProgress) {
      submitRegistration(lastSubmission);
    }
  });

  function showEmptyState() {
    result.setAttribute('aria-busy', 'false');
    result.innerHTML = `
      <div class="registration-state">
        <h3>No demo request yet</h3>
        <p>Complete the sample form to see a clearly labelled placeholder response.</p>
      </div>
    `;
  }

  function showSuccess(response) {
    const state = document.createElement('div');
    state.className = 'registration-state registration-state-success';

    const label = document.createElement('p');
    label.className = 'registration-badge';
    label.textContent = 'FAKE / DEMO RESPONSE';

    const heading = document.createElement('h3');
    heading.textContent = 'Sample request received';

    const explanation = document.createElement('p');
    explanation.textContent = 'This mock response does not create a profile or verify a lawyer.';

    const details = document.createElement('dl');
    details.className = 'registration-response-details';
    const idTerm = document.createElement('dt');
    idTerm.textContent = 'Demo response ID';
    const idValue = document.createElement('dd');
    idValue.textContent = response.id;
    const statusTerm = document.createElement('dt');
    statusTerm.textContent = 'Status';
    const statusValue = document.createElement('dd');
    statusValue.textContent = response.status;
    details.append(idTerm, idValue, statusTerm, statusValue);

    state.append(label, heading, explanation, details);
    result.replaceChildren(state);
    result.setAttribute('aria-busy', 'false');
  }

  function showError(error) {
    const state = document.createElement('div');
    state.className = 'registration-state registration-state-error';
    state.setAttribute('role', 'alert');

    const message = document.createElement('p');
    message.textContent = `Could not submit the demo request: ${error.message}`;

    const retryButton = document.createElement('button');
    retryButton.className = 'btn btn-outline';
    retryButton.type = 'button';
    retryButton.dataset.retryRegistration = '';
    retryButton.textContent = 'Try again';

    state.append(message, retryButton);
    result.replaceChildren(state);
    result.setAttribute('aria-busy', 'false');
  }

  async function submitRegistration(registration) {
    requestInProgress = true;
    fields.disabled = true;
    submitButton.disabled = true;
    resetButton.disabled = true;
    result.setAttribute('aria-busy', 'true');
    result.innerHTML = '<div class="registration-state">Submitting FAKE / DEMO request…</div>';

    try {
      const response = await window.LawGlanceApi.registerLawyer(registration);
      if (typeof response.id !== 'string' || response.status !== 'unverified') {
        throw new Error('The API returned an invalid registration response.');
      }
      showSuccess(response);
    } catch (error) {
      showError(error);
    } finally {
      requestInProgress = false;
      fields.disabled = false;
      submitButton.disabled = false;
      resetButton.disabled = false;
    }
  }
});

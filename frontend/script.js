document.addEventListener('DOMContentLoaded', () => {
  initActionButtons();
  initChips();
  initStatsWidgets();
});

function initActionButtons() {
  document.querySelectorAll('[data-action]').forEach((el) => {
    el.addEventListener('click', (event) => {
      const action = el.getAttribute('data-action');
      handleAction(action, event);
    });
  });
}

function handleAction(action, event) {
  switch (action) {
    case 'ask-assistant':
      window.location.href = 'chat.html';
      break;
    case 'open-research':
      window.location.href = 'research.html';
      break;
    case 'browse-corpus':
      window.location.href = 'browse.html';
      break;
    case 'open-agreement-intelligence':
      window.location.href = 'agreement.html';
      break;
    case 'register-lawyer':
      window.location.href = 'lawyer-registration.html';
      break;
    default:
      console.log('Unhandled action:', action);
  }
}

function initChips() {
  document.querySelectorAll('.chip:not(.chip-static)').forEach((chip) => {
    chip.addEventListener('click', () => {
      const query = chip.textContent.trim();
      console.log('Example query selected:', query);
      // TODO: send `query` to the research search box / API.
    });
  });
}

function initStatsWidgets() {
  document.querySelectorAll('[data-stats-widget]').forEach((statsBlock) => {
    const statsStatus = statsBlock.querySelector('[data-stats-status]');
    const casesCount = statsBlock.querySelector('[data-stat-cases]');
    const actsCount = statsBlock.querySelector('[data-stat-acts]');
    let requestId = 0;

    if (!statsStatus || !casesCount || !actsCount) return;

    statsStatus.addEventListener('click', (event) => {
      if (event.target instanceof Element && event.target.closest('[data-retry-stats]')) {
        loadStats();
      }
    });

    async function loadStats() {
      const currentRequestId = ++requestId;
      statsBlock.setAttribute('aria-busy', 'true');
      casesCount.textContent = '—';
      actsCount.textContent = '—';
      statsStatus.classList.remove('is-empty', 'is-error');
      statsStatus.textContent = 'Loading FAKE / DEMO counts…';

      try {
        const stats = await window.LawGlanceApi.getStats();
        if (currentRequestId !== requestId) return;
        if (!Number.isInteger(stats.acts) || stats.acts < 0
          || !Number.isInteger(stats.cases) || stats.cases < 0) {
          throw new Error('The API returned invalid demo counts.');
        }

        casesCount.textContent = new Intl.NumberFormat().format(stats.cases);
        actsCount.textContent = new Intl.NumberFormat().format(stats.acts);
        if (stats.cases === 0 && stats.acts === 0) {
          statsStatus.classList.add('is-empty');
          statsStatus.textContent = 'No FAKE / DEMO records are available yet.';
        } else {
          statsStatus.textContent = 'Counts represent FAKE / DEMO records only.';
        }
      } catch (error) {
        if (currentRequestId !== requestId) return;
        statsStatus.classList.add('is-error');

        const message = document.createElement('span');
        message.setAttribute('role', 'alert');
        message.textContent = `Could not load demo counts: ${error.message}`;
        const retryButton = document.createElement('button');
        retryButton.className = 'btn btn-outline btn-sm';
        retryButton.type = 'button';
        retryButton.dataset.retryStats = '';
        retryButton.textContent = 'Retry';
        statsStatus.replaceChildren(message, retryButton);
      } finally {
        if (currentRequestId === requestId) statsBlock.setAttribute('aria-busy', 'false');
      }
    }

    loadStats();
  });
}

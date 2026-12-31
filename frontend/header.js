(() => {
  const mount = document.querySelector('[data-site-header]');
  if (!mount) return;

  const currentPage = document.body.dataset.page;
  const navLink = (page, href, label) => {
    const active = currentPage === page;
    return `<a href="${href}"${active ? ' class="is-active" aria-current="page"' : ''}>${label}</a>`;
  };

  mount.innerHTML = `
    <header class="site-header">
      <div class="wrap header-inner">
        <a class="brand" href="index.html#home" aria-label="LawGlance home">
          <span class="brand-mark" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 3v18M6 7l-3.5 7a3.5 3.5 0 0 0 7 0L6 7Zm12 0l-3.5 7a3.5 3.5 0 0 0 7 0L18 7ZM3 21h18M4 7h16" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </span>
          <span class="brand-text">
            <strong>LawGlance</strong>
            <small>AI Legal Assistant</small>
          </span>
        </a>

        <nav class="main-nav" id="main-nav" aria-label="Main navigation">
          ${navLink('home', 'index.html#home', 'Home')}
          ${navLink('chat', 'chat.html', 'Assistant')}
          ${navLink('research', 'research.html', 'Research')}
          ${navLink('browse', 'browse.html', 'Browse')}
          ${navLink('agreement-intelligence', 'agreement.html', 'Agreement Intelligence')}
          ${navLink('lawyer-registration', 'lawyer-registration.html', 'Register as Lawyer')}
          ${navLink('about', 'about.html', 'About')}
        </nav>

        <div class="header-actions">
          <button class="btn btn-ghost btn-sm" type="button">Sign in</button>
          <button class="icon-btn nav-toggle" id="nav-toggle" type="button" aria-label="Open menu" aria-expanded="false">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </button>
        </div>
      </div>
    </header>
  `;

  const toggle = mount.querySelector('#nav-toggle');
  const nav = mount.querySelector('#main-nav');

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
})();

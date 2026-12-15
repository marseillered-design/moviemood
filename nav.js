// Shared top navigation, loaded after i18n.js on every page with a nav bar (links are absolute:
// it also runs on server-rendered pages like /moods/rainy-day-movies):
// two main links, favorites with a counter, and a menu for everything used less often
// (watched list, language, theme).
(function () {
  // Pages that exist in every language list their versions in <head>: go to the chosen one.
  // Others (favorites, trailers) just reload in the new language.
  function switchLanguage(code) {
    try { localStorage.setItem('lang', code); } catch (e) {}
    const version = document.querySelector(`link[rel="alternate"][hreflang="${code}"]`);
    const prefixed = /^\/(uk|ru|fr|es|de)(\/|$)/.test(window.location.pathname);
    if (version) window.location.href = version.href + window.location.search;
    else if (prefixed) window.location.href = window.mmLangPath(window.location.pathname, code) + window.location.search;
    else {
      // ?lang= would otherwise win over the new choice (i18n.js)
      const url = new URL(window.location.href);
      if (url.searchParams.has('lang')) url.searchParams.set('lang', code);
      window.location.href = url.href;
    }
  }

  // The language links in the footer switch this page, like the menu (without a script they lead home)
  document.querySelectorAll('.ft-langs a[data-lang]').forEach(link => {
    link.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || link.dataset.lang === window.MM_LANG) return;
      e.preventDefault();
      switchLanguage(link.dataset.lang);
    });
  });

  const container = document.querySelector('.home-nav > div, .movie-nav .nav-links');
  if (!container) return;

  // The page's own script already handles clicks on the theme button: keep that element
  const themeToggle = document.getElementById('theme-toggle');

  function readCount(key) {
    try {
      const list = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(list) ? list.length : 0;
    } catch (e) {
      return 0;
    }
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  const here = window.location.pathname.split('/').pop() || 'index.html';

  function textLink(href, label) {
    const link = el('a', 'nav-text-link', label);
    link.href = href;
    if (href.endsWith(here) && here !== 'index.html') link.classList.add('active');
    return link;
  }

  function menuLink(href, icon, label, count) {
    const link = el('a', 'nav-menu-item');
    link.href = href;
    const text = el('span', '', ` ${label}`);
    text.prepend(mmIcon(icon));
    link.append(text);
    if (count) link.append(el('span', 'nav-menu-count', String(count)));
    return link;
  }

  const favoritesCount = readCount('favorites');
  const watchedCount = readCount('watched');

  // Favorites: always visible, like a shopping cart
  const favorites = el('a', 'nav-icon-btn nav-favorites-btn');
  favorites.append(mmIcon('heart'));
  favorites.href = '/favorites.html';
  favorites.title = t('nav.favorites');
  favorites.setAttribute('aria-label', t('nav.favorites'));
  if (favoritesCount) favorites.append(el('span', 'nav-badge', favoritesCount > 99 ? '99+' : String(favoritesCount)));

  // Menu
  const menu = el('div', 'nav-menu');
  const menuButton = el('button', 'nav-icon-btn');
  menuButton.append(mmIcon('menu'));
  menuButton.type = 'button';
  menuButton.title = t('nav.menu');
  menuButton.setAttribute('aria-label', t('nav.menu'));
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-haspopup', 'true');

  const panel = el('div', 'nav-menu-panel');
  panel.hidden = true;
  // On phones the trailers link does not fit next to the logo: it moves into the menu
  const mobileLinks = el('div', 'nav-menu-mobile');
  mobileLinks.append(menuLink('/feed.html', 'play', t('nav.feed')));

  panel.append(
    mobileLinks,
    // mood collections also open from the 😊 button next to the search on the home page
    menuLink(window.mmLangPath('/moods'), 'grid', t('nav.moods')),
    el('div', 'nav-menu-sep'),
    menuLink('/favorites.html', 'heart', t('nav.favorites'), favoritesCount),
    menuLink('/seen.html', 'eye', t('nav.seen'), watchedCount),
    el('div', 'nav-menu-sep')
  );

  const languageRow = el('label', 'nav-menu-row');
  languageRow.append(el('span', '', t('nav.language')));
  const languageSelect = el('select', 'lang-select');
  for (const [code, name] of Object.entries(window.MM_LANGUAGES || {})) {
    const option = el('option', '', name);
    option.value = code;
    option.selected = code === window.MM_LANG;
    languageSelect.append(option);
  }
  languageSelect.addEventListener('change', () => switchLanguage(languageSelect.value));
  languageRow.append(languageSelect);
  panel.append(languageRow);

  if (themeToggle) {
    themeToggle.classList.add('nav-menu-item');
    themeToggle.title = t('nav.theme');
    themeToggle.setAttribute('aria-label', t('nav.theme'));
    themeToggle.append(el('span', 'nav-theme-label', t('nav.theme_short')));
    panel.append(themeToggle);
  }

  menu.append(menuButton, panel);

  function setOpen(open) {
    panel.hidden = !open;
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.classList.toggle('active', open);
  }

  menuButton.addEventListener('click', e => {
    e.stopPropagation();
    setOpen(panel.hidden);
  });
  panel.addEventListener('click', e => e.stopPropagation());
  document.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.hidden) {
      setOpen(false);
      menuButton.focus();
    }
  });

  container.classList.add('nav-main');
  container.replaceChildren(
    textLink('/feed.html', t('nav.feed')),
    favorites,
    menu
  );
})();

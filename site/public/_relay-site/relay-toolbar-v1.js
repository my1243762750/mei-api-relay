(() => {
  const gateway = document.body.hasAttribute('data-relay-gateway');
  const relayHome = '/mei-relay/';
  const searchTarget = '/dashboard/overview#mei-search';
  const appearanceTarget = '/dashboard/overview#mei-appearance';
  const themeKey = 'newapi:theme:v1:mode';
  const languageKey = 'i18nextLng';
  const languages = [
    ['zhCN', '简体中文'], ['en', 'English'], ['fr', 'Français'], ['ru', 'Русский'],
    ['ja', '日本語'], ['vi', 'Tiếng Việt'], ['zhTW', '繁體中文'],
  ];
  const words = {
    en: ['Home', 'Console', 'Model Square', 'Rankings', 'Docs', 'About', 'Search', 'Notifications', 'Change language', 'Toggle theme', 'My account', 'Sign in', 'Light', 'Dark', 'System', 'Profile', 'Security & Access', 'Wallet', 'Sign out', 'Appearance settings', 'No notifications', 'Loading…', 'Unable to load notifications', 'Sign out of this session?', 'Unable to sign out'],
    zhCN: ['主页', '控制台', '模型广场', '排行榜', '文档', '关于', '搜索', '通知', '更改语言', '切换主题', '我的账户', '登录', '浅色', '深色', '系统', '个人资料', '安全与访问', '钱包', '登出', '外观设置', '暂无通知', '加载中…', '暂时无法加载通知', '确定退出当前登录？', '暂时无法登出'],
    zhTW: ['主頁', '控制台', '模型廣場', '排行榜', '文件', '關於', '搜尋', '通知', '更改語言', '切換主題', '我的帳戶', '登入', '淺色', '深色', '系統', '個人資料', '安全與存取', '錢包', '登出', '外觀設定', '暫無通知', '載入中…', '暫時無法載入通知', '確定退出目前登入？', '暫時無法登出'],
    fr: ['Accueil', 'Console', 'Place des modèles', 'Classements', 'Documents', 'À propos', 'Rechercher', 'Notifications', 'Changer de langue', 'Basculer le thème', 'Mon compte', 'Se connecter', 'Clair', 'Sombre', 'Système', 'Profil', 'Sécurité et accès', 'Portefeuille', 'Se déconnecter', 'Apparence', 'Aucune notification', 'Chargement…', 'Impossible de charger les notifications', 'Se déconnecter de cette session ?', 'Impossible de se déconnecter'],
    ru: ['Главная', 'Консоль', 'Витрина моделей', 'Рейтинги', 'Документы', 'О проекте', 'Поиск', 'Уведомления', 'Изменить язык', 'Переключить тему', 'Мой аккаунт', 'Войти', 'Светлая', 'Тёмная', 'Система', 'Профиль', 'Безопасность и доступ', 'Кошелек', 'Выйти', 'Оформление', 'Нет уведомлений', 'Загрузка…', 'Не удалось загрузить уведомления', 'Выйти из текущего сеанса?', 'Не удалось выйти'],
    ja: ['ホーム', 'コンソール', 'モデル広場', 'ランキング', 'ドキュメント', 'このサービスについて', '検索', '通知', '言語を変更', 'テーマの切り替え', 'マイアカウント', 'ログイン', 'ライト', 'ダーク', 'システム', 'プロフィール', 'セキュリティとアクセス', 'ウォレット', 'ログアウト', '外観設定', '通知はありません', '読み込み中…', '通知を読み込めません', 'このセッションからログアウトしますか？', 'ログアウトできません'],
    vi: ['Trang chủ', 'Bảng điều khiển', 'Quảng trường mô hình', 'Bảng xếp hạng', 'Tài liệu', 'Giới thiệu', 'Tìm kiếm', 'Thông báo', 'Đổi ngôn ngữ', 'Chuyển đổi giao diện', 'Tài khoản', 'Đăng nhập', 'Sáng', 'Tối', 'Hệ thống', 'Hồ sơ', 'Bảo mật và truy cập', 'Ví', 'Đăng xuất', 'Giao diện', 'Không có thông báo', 'Đang tải…', 'Không thể tải thông báo', 'Đăng xuất khỏi phiên này?', 'Không thể đăng xuất'],
  };
  const roleLabels = {
    en: ['Admin', 'Super Admin'],
    zhCN: ['管理员', '超级管理员'],
    zhTW: ['管理員', '超級管理員'],
    fr: ['Administrateur', 'Super Administrateur'],
    ru: ['Администратор', 'Суперадмин'],
    ja: ['管理者', 'スーパー管理者'],
    vi: ['Quản trị viên', 'Siêu Quản trị viên'],
  };
  const icons = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    notices: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0"/>',
    language: '<path d="M2 5h12M7 2l2 3M5 5c1 4 4 7 8 9M11 5c-1 4-4 8-8 10m11 6 4-10 4 10m-6.5-3h5"/>',
    theme: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
    account: '<circle cx="12" cy="8" r="3.5"/><path d="M5 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2"/>',
  };
  const hostSelector = gateway
    ? '#root header:has(> div > [data-slot="sidebar-trigger"]) > div, #root header > div > nav:has(> div[class*="system-brand"])'
    : 'header > .relay-header';

  let active;
  let currentHost;
  let publicRole;
  let roleRequest;

  function signedIn() {
    return document.cookie.split(';').some((part) => part.trim() === 'new_api_has_session=1');
  }

  function storage(key, value) {
    try {
      if (value !== undefined) localStorage.setItem(key, value);
      return localStorage.getItem(key);
    } catch {
      return undefined;
    }
  }

  function nativeTool(tool, host) {
    if (!gateway || !host) return null;
    return host.querySelector(tool === 'search' ? 'button:not(.relay-toolbar__search):has(> kbd)' : 'button[data-slot="sheet-trigger"]');
  }

  function openWorkspaceTool(tool) {
    const native = nativeTool(tool, currentHost);
    if (native) {
      native.click();
      return;
    }
    const target = tool === 'search' ? searchTarget : appearanceTarget;
    location.assign(signedIn() ? target : '/sign-in?redirect=' + encodeURIComponent(target));
  }

  function activateWorkspaceIntent() {
    const target = location.hash === '#mei-search' ? 'search' : location.hash === '#mei-appearance' ? 'appearance' : null;
    if (!target || !location.pathname.startsWith('/dashboard')) return;
    const native = nativeTool(target, currentHost);
    if (!native) return;
    history.replaceState(history.state, '', location.pathname + location.search);
    native.click();
  }

  function labelButton(label, icon) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'relay-toolbar__button';
    button.title = label;
    button.setAttribute('aria-label', label);
    button.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${icons[icon]}</svg>`;
    return button;
  }

  function paragraph(text) {
    const item = document.createElement('p');
    item.textContent = text;
    return item;
  }

  async function publicData(path) {
    const response = await fetch(path, { credentials: 'same-origin' });
    const data = await response.json();
    if (!response.ok || !data.success) throw new Error('Public site data is unavailable');
    return data.data;
  }

  function refreshPublicRole() {
    if (gateway || document.hidden) return;
    if (!signedIn()) {
      publicRole = undefined;
      updateAccount?.();
      return;
    }
    if (roleRequest) return;
    roleRequest = publicData('/api/user/auth/account-role')
      .then((data) => { publicRole = data?.role; })
      .catch(() => { publicRole = undefined; })
      .finally(() => {
        roleRequest = undefined;
        updateAccount?.();
      });
  }

  function plainText(value) {
    return typeof value === 'string'
      ? value.replace(/<[^>]+>/g, '').trim()
      : '';
  }

  async function notices(panel, empty, loading, failure) {
    panel.append(paragraph(loading));
    try {
      const [notice, status] = await Promise.all([publicData('/api/notice'), publicData('/api/status')]);
      const announcements = status?.announcements_enabled && Array.isArray(status.announcements)
        ? status.announcements.slice(0, 20).map((item) => plainText(item?.content))
        : [];
      const messages = [plainText(notice), ...announcements].filter(Boolean);
      if (active?.panel === panel && panel.dataset.tool === 'notices') panel.replaceChildren(...(messages.length ? messages : [empty]).map(paragraph));
    } catch {
      if (active?.panel === panel && panel.dataset.tool === 'notices') panel.replaceChildren(paragraph(failure));
    }
  }

  function closePanel(restoreFocus = false) {
    if (!active) return;
    const { button, panel } = active;
    active = undefined;
    panel.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    if (restoreFocus) button.focus();
  }

  function buildToolbar(host) {
    const defaultLanguage = navigator.language.toLowerCase().startsWith('zh') ? 'zhCN' : 'en';
    const language = storage(languageKey) || defaultLanguage;
    const [home, consoleLabel, models, rankings, docs, about, search, notice, languageLabel, theme, account, login, light, dark, system, profile, security, wallet, logout, appearance, empty, loading, failure, confirmLogout, logoutError] = words[language] || words.en;
    const toolbar = document.createElement('div');
    toolbar.className = 'relay-toolbar';
    const searchButton = labelButton(search, 'search');
    searchButton.classList.add('relay-toolbar__search');
    const searchText = document.createElement('span');
    searchText.textContent = search;
    searchButton.append(searchText);
    searchButton.addEventListener('click', () => openWorkspaceTool('search'));
    toolbar.append(searchButton);

    const panel = document.createElement('div');
    panel.className = 'relay-toolbar__panel';
    panel.id = 'mei-toolbar-panel';
    panel.hidden = true;
    panel.setAttribute('role', 'region');

    function menu(label, icon, render) {
      const button = labelButton(label, icon);
      button.setAttribute('aria-expanded', 'false');
      button.setAttribute('aria-controls', panel.id);
      button.addEventListener('click', (event) => {
        const wasOpen = active?.button === button;
        closePanel();
        if (wasOpen) return;
        panel.dataset.tool = icon;
        panel.setAttribute('aria-label', label);
        panel.replaceChildren();
        panel.hidden = false;
        active = { button, panel };
        button.setAttribute('aria-expanded', 'true');
        render();
        if (event.detail === 0) panel.querySelector('button, a')?.focus();
      });
      toolbar.append(button);
      return button;
    }

    function choice(label, action, selected) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      if (selected !== undefined) button.setAttribute('aria-pressed', String(selected));
      button.addEventListener('click', action);
      panel.append(button);
    }

    menu(notice, 'notices', () => void notices(panel, empty, loading, failure));
    menu(languageLabel, 'language', () => {
      for (const [code, name] of languages) {
        choice(name, () => {
          storage(languageKey, code);
          location.reload();
        }, code === language);
      }
    });
    menu(theme, 'theme', () => {
      for (const [mode, name] of [['light', light], ['dark', dark], ['system', system]]) {
        choice(name, () => {
          storage(themeKey, mode);
          storage('starlight-theme', mode === 'system' ? '' : mode);
          const select = host.querySelector('starlight-theme-select select');
          if (select) {
            select.value = mode === 'system' ? 'auto' : mode;
            select.dispatchEvent(new Event('change', { bubbles: true }));
            closePanel(true);
          } else {
            location.reload();
          }
        }, (storage(themeKey) || 'system') === mode);
      }
      if (signedIn()) choice(appearance, () => {
        closePanel(true);
        openWorkspaceTool('appearance');
      });
    });
    const accountButton = menu(account, 'account', () => {
      for (const [href, text] of [['/profile', profile], ['/security', security], ['/wallet', wallet]]) {
        const link = document.createElement('a');
        link.href = href;
        link.textContent = text;
        panel.append(link);
      }
      choice(logout, async () => {
        if (!window.confirm(confirmLogout)) return;
        try {
          const response = await fetch('/api/user/auth/logout', { method: 'POST', credentials: 'same-origin' });
          if (!response.ok || !(await response.json()).success) throw new Error('Sign out failed');
          location.assign('/sign-in');
        } catch {
          panel.append(paragraph(logoutError));
        }
      });
    });
    accountButton.classList.add('relay-toolbar__account');
    const accountRole = document.createElement('span');
    accountRole.className = 'relay-toolbar__account-role';
    accountRole.hidden = true;
    accountButton.append(accountRole);
    const loginLink = document.createElement('a');
    loginLink.href = '/sign-in?redirect=%2Fdashboard';
    loginLink.textContent = login;
    loginLink.className = 'relay-toolbar__button relay-toolbar__login';
    toolbar.append(loginLink, panel);

    const updateAccount = () => {
      const session = signedIn();
      const [admin, root] = roleLabels[language] || roleLabels.en;
      const role = !session ? '' : gateway
        ? host.querySelector('[data-relay-account-role]')?.dataset.relayAccountRole ?? ''
        : publicRole === 100 ? root : publicRole === 10 ? admin : '';
      accountButton.hidden = !session;
      loginLink.hidden = session;
      if (accountRole.textContent !== role) {
        accountRole.textContent = role;
        accountRole.hidden = !role;
        const label = role ? `${account} · ${role}` : account;
        accountButton.title = label;
        accountButton.setAttribute('aria-label', label);
      }
    };
    updateAccount();
    if (!gateway) {
      const nav = host.querySelector('nav');
      for (const [path, name] of [[relayHome, home], ['/dashboard', consoleLabel], ['/pricing', models], ['/rankings', rankings], ['/guide/', docs], ['/about', about]]) {
        const link = nav?.querySelector(`a[href="${path}"]`);
        if (link && link.textContent !== name) link.textContent = name;
      }
    }
    return { toolbar, updateAccount };
  }

  let updateAccount;
  function mount() {
    const host = document.querySelector(hostSelector);
    if (host !== currentHost || (host && !host.querySelector(':scope > .relay-toolbar'))) {
      closePanel();
      currentHost = host;
      updateAccount = undefined;
      if (host) {
        const mounted = buildToolbar(host);
        host.append(mounted.toolbar);
        host.dataset.relayToolbar = '';
        updateAccount = mounted.updateAccount;
      }
    }
    if (gateway && host) {
      for (const link of host.querySelectorAll('a[href="/"]')) link.setAttribute('href', relayHome);
    }
    updateAccount?.();
    activateWorkspaceIntent();
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closePanel(true);
  });
  document.addEventListener('pointerdown', (event) => {
    if (active && !active.panel.parentElement.contains(event.target)) closePanel();
  });
  window.addEventListener('pageshow', (event) => {
    mount();
    if (event.persisted) refreshPublicRole();
  });
  window.addEventListener('hashchange', mount);
  document.addEventListener('visibilitychange', () => {
    mount();
    refreshPublicRole();
  });
  if (gateway) {
    const observer = new MutationObserver(mount);
    observer.observe(document.getElementById('root'), {
      childList: true,
      subtree: true,
      attributeFilter: ['data-relay-account-role'],
    });
  }
  mount();
  refreshPublicRole();
})();

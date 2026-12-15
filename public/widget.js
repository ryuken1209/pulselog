(function () {
  'use strict';

  var HOST_ID = 'pulselog-widget-host';
  if (document.getElementById(HOST_ID)) {
    return;
  }

  var currentScript =
    document.currentScript || document.querySelector('script[data-key]');
  if (!currentScript) {
    return;
  }

  var publicKey = (currentScript.getAttribute('data-key') || '').trim();
  if (!publicKey) {
    if (typeof console !== 'undefined' && console.warn) {
      console.warn('[PulseLog] Missing data-key attribute on widget script.');
    }
    return;
  }

  var rawPosition = (
    currentScript.getAttribute('data-position') || 'bottom-right'
  )
    .trim()
    .toLowerCase();
  var position = rawPosition === 'bottom-left' ? 'bottom-left' : 'bottom-right';

  var apiBase = '';
  try {
    var scriptSrc = currentScript.getAttribute('src') || '';
    apiBase = new URL(scriptSrc, window.location.href).origin;
  } catch {
    apiBase = window.location.origin;
  }

  var VISITOR_KEY = 'pulselog_visitor_id';
  var SEEN_KEY = 'pulselog_seen_' + publicKey;
  var EMOJIS = ['🔥', '❤️', '👍'];

  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignore storage errors in restricted browsing modes.
    }
  }

  function generateVisitorId() {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return 'vis_' + crypto.randomUUID().replace(/-/g, '');
    }
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      var bytes = new Uint8Array(16);
      crypto.getRandomValues(bytes);
      var hex = '';
      for (var i = 0; i < bytes.length; i++) {
        hex += bytes[i].toString(16).padStart(2, '0');
      }
      return 'vis_' + hex;
    }
    return (
      'vis_' +
      Math.random().toString(36).slice(2) +
      Date.now().toString(36)
    );
  }

  function getVisitorId() {
    var existing = readStorage(VISITOR_KEY);
    if (existing) return existing;
    var created = generateVisitorId();
    writeStorage(VISITOR_KEY, created);
    return created;
  }

  function sanitizeHexColor(hex) {
    if (typeof hex === 'string' && /^#[0-9a-fA-F]{6}$/.test(hex.trim())) {
      return hex.trim();
    }
    return '#6366f1';
  }

  function getContrastColor(hex) {
    var safe = sanitizeHexColor(hex);
    var r = parseInt(safe.slice(1, 3), 16);
    var g = parseInt(safe.slice(3, 5), 16);
    var b = parseInt(safe.slice(5, 7), 16);
    var luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.65 ? '#09090b' : '#ffffff';
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderInlineMarkdown(rawText) {
    var escaped = escapeHtml(rawText);

    // Inline code first using placeholder tokens so markdown inside code isn't transformed.
    var codeTokens = [];
    escaped = escaped.replace(/`([^`]+)`/g, function (_m, code) {
      var idx = codeTokens.length;
      codeTokens.push('<code>' + code + '</code>');
      return '\u0000CODE' + idx + '\u0000';
    });

    // Safe links: [label](url)
    escaped = escaped.replace(
      /\[([^\]]+)\]\(([^)]+)\)/g,
      function (_m, label, rawUrl) {
        var decodedUrl = rawUrl.replace(/&amp;/g, '&').trim();
        var isSafe =
          decodedUrl.indexOf('https://') === 0 ||
          decodedUrl.indexOf('http://') === 0 ||
          decodedUrl.indexOf('/') === 0;
        if (!isSafe) {
          return label;
        }
        return (
          '<a href="' +
          escapeHtml(decodedUrl) +
          '" target="_blank" rel="noopener noreferrer">' +
          label +
          '</a>'
        );
      }
    );

    // Bold and italic
    escaped = escaped.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    escaped = escaped.replace(/\*([^*]+)\*/g, '<em>$1</em>');

    // Restore inline code tokens
    escaped = escaped.replace(/\u0000CODE(\d+)\u0000/g, function (_m, idx) {
      return codeTokens[Number(idx)] || '';
    });

    return escaped;
  }

  function renderMarkdown(markdown) {
    if (!markdown) return '';
    var lines = String(markdown).replace(/\r\n/g, '\n').split('\n');
    var html = [];
    var i = 0;

    while (i < lines.length) {
      var line = lines[i];
      var trimmed = line.trim();

      if (!trimmed) {
        i++;
        continue;
      }

      if (trimmed.indexOf('### ') === 0) {
        html.push('<h4>' + renderInlineMarkdown(trimmed.slice(4)) + '</h4>');
        i++;
        continue;
      }

      if (trimmed.indexOf('## ') === 0 || trimmed.indexOf('# ') === 0) {
        var offset = trimmed.indexOf('## ') === 0 ? 3 : 2;
        html.push('<h3>' + renderInlineMarkdown(trimmed.slice(offset)) + '</h3>');
        i++;
        continue;
      }

      if (/^[-*]\s+/.test(trimmed)) {
        var items = [];
        while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
          items.push(
            '<li>' +
              renderInlineMarkdown(lines[i].trim().replace(/^[-*]\s+/, '')) +
              '</li>'
          );
          i++;
        }
        html.push('<ul>' + items.join('') + '</ul>');
        continue;
      }

      var para = [];
      while (
        i < lines.length &&
        lines[i].trim() !== '' &&
        lines[i].trim().indexOf('#') !== 0 &&
        !/^[-*]\s+/.test(lines[i].trim())
      ) {
        para.push(lines[i].trim());
        i++;
      }
      html.push('<p>' + renderInlineMarkdown(para.join(' ')) + '</p>');
    }

    return html.join('');
  }

  function formatDate(iso) {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return '';
    }
  }

  function getTagClass(tag) {
    if (tag === 'New') return 'pl-tag pl-tag-new';
    if (tag === 'Improvement') return 'pl-tag pl-tag-improvement';
    return 'pl-tag pl-tag-bugfix';
  }

  var state = {
    open: false,
    loading: true,
    error: null,
    hasUnread: false,
    workspace: {
      name: 'Changelog',
      brand_color: '#6366f1',
    },
    posts: [],
    visitorId: getVisitorId(),
  };

  function buildStyles() {
    var isLeft = position === 'bottom-left';
    var sideProp = isLeft ? 'left: 20px;' : 'right: 20px;';
    var drawerSide = isLeft
      ? 'left: 0; border-right: 1px solid #e4e4e7; transform: translateX(-100%);'
      : 'right: 0; border-left: 1px solid #e4e4e7; transform: translateX(100%);';

    return [
      ':host {',
      '  all: initial;',
      '  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;',
      '  color: #09090b;',
      '  --pl-brand: #6366f1;',
      '  --pl-brand-text: #ffffff;',
      '}',
      '*, *::before, *::after { box-sizing: border-box; }',
      '.pl-launcher {',
      '  position: fixed;',
      '  bottom: 20px;',
      '  ' + sideProp,
      '  z-index: 2147483000;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 8px;',
      '  padding: 10px 16px;',
      '  border: none;',
      '  border-radius: 9999px;',
      '  background-color: var(--pl-brand);',
      '  color: var(--pl-brand-text);',
      '  font-family: inherit;',
      '  font-size: 13px;',
      '  font-weight: 600;',
      '  line-height: 1;',
      '  cursor: pointer;',
      '  box-shadow: 0 10px 25px -5px rgba(9, 9, 11, 0.22), 0 4px 10px -4px rgba(9, 9, 11, 0.12);',
      '  transition: transform 150ms ease, box-shadow 150ms ease, opacity 150ms ease;',
      '}',
      '.pl-launcher:hover { transform: translateY(-1px); box-shadow: 0 14px 28px -6px rgba(9, 9, 11, 0.28); }',
      '.pl-launcher:active { transform: translateY(0); }',
      '.pl-launcher-icon { width: 15px; height: 15px; flex-shrink: 0; }',
      '.pl-unread-dot {',
      '  position: absolute;',
      '  top: -2px;',
      '  right: -2px;',
      '  width: 11px;',
      '  height: 11px;',
      '  border-radius: 9999px;',
      '  background: #ef4444;',
      '  border: 2px solid #ffffff;',
      '  box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.25);',
      '}',
      '.pl-unread-dot[hidden] { display: none; }',
      '.pl-backdrop {',
      '  position: fixed;',
      '  inset: 0;',
      '  z-index: 2147483001;',
      '  background: rgba(9, 9, 11, 0.36);',
      '  backdrop-filter: blur(2px);',
      '  opacity: 0;',
      '  pointer-events: none;',
      '  transition: opacity 220ms ease;',
      '}',
      '.pl-backdrop.is-open { opacity: 1; pointer-events: auto; }',
      '.pl-drawer {',
      '  position: fixed;',
      '  top: 0;',
      '  bottom: 0;',
      '  ' + drawerSide,
      '  z-index: 2147483002;',
      '  width: min(420px, 100vw);',
      '  background: #ffffff;',
      '  display: flex;',
      '  flex-direction: column;',
      '  box-shadow: 0 25px 50px -12px rgba(9, 9, 11, 0.25);',
      '  transition: transform 240ms cubic-bezier(0.16, 1, 0.3, 1);',
      '}',
      '.pl-drawer.is-open { transform: translateX(0); }',
      '.pl-accent-bar { height: 4px; width: 100%; background: var(--pl-brand); flex-shrink: 0; }',
      '.pl-header {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 12px;',
      '  padding: 16px 20px;',
      '  border-bottom: 1px solid #f4f4f5;',
      '}',
      '.pl-header-left { display: flex; align-items: center; gap: 10px; min-width: 0; }',
      '.pl-avatar {',
      '  width: 30px;',
      '  height: 30px;',
      '  border-radius: 8px;',
      '  background: var(--pl-brand);',
      '  color: var(--pl-brand-text);',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  font-size: 13px;',
      '  font-weight: 700;',
      '  flex-shrink: 0;',
      '}',
      '.pl-title-wrap { min-width: 0; }',
      '.pl-title { margin: 0; font-size: 15px; font-weight: 600; color: #09090b; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
      '.pl-subtitle { margin: 2px 0 0; font-size: 12px; color: #71717a; }',
      '.pl-close {',
      '  border: none;',
      '  background: transparent;',
      '  color: #71717a;',
      '  width: 30px;',
      '  height: 30px;',
      '  border-radius: 8px;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  cursor: pointer;',
      '  font-size: 18px;',
      '  line-height: 1;',
      '}',
      '.pl-close:hover { background: #f4f4f5; color: #09090b; }',
      '.pl-body { flex: 1; overflow-y: auto; padding: 16px 20px; background: #fafafa; }',
      '.pl-state-box {',
      '  background: #ffffff;',
      '  border: 1px solid #e4e4e7;',
      '  border-radius: 14px;',
      '  padding: 28px 20px;',
      '  text-align: center;',
      '  font-size: 13px;',
      '  color: #52525b;',
      '}',
      '.pl-retry {',
      '  margin-top: 12px;',
      '  padding: 7px 14px;',
      '  border-radius: 8px;',
      '  border: 1px solid #e4e4e7;',
      '  background: #ffffff;',
      '  color: #09090b;',
      '  font-size: 12px;',
      '  font-weight: 500;',
      '  cursor: pointer;',
      '}',
      '.pl-retry:hover { background: #f4f4f5; }',
      '.pl-post-list { display: flex; flex-direction: column; gap: 14px; }',
      '.pl-post {',
      '  background: #ffffff;',
      '  border: 1px solid #e4e4e7;',
      '  border-radius: 14px;',
      '  padding: 16px;',
      '}',
      '.pl-post-meta { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }',
      '.pl-tag {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  padding: 2px 9px;',
      '  border-radius: 9999px;',
      '  font-size: 11px;',
      '  font-weight: 600;',
      '  border: 1px solid transparent;',
      '}',
      '.pl-tag-new { background: #ecfdf5; color: #047857; border-color: #a7f3d0; }',
      '.pl-tag-improvement { background: #eef2ff; color: #4338ca; border-color: #c7d2fe; }',
      '.pl-tag-bugfix { background: #fffbeb; color: #b45309; border-color: #fde68a; }',
      '.pl-date { font-size: 11px; color: #71717a; }',
      '.pl-post-title { margin: 0 0 8px; font-size: 15px; font-weight: 600; line-height: 1.35; color: #09090b; }',
      '.pl-markdown { font-size: 13px; line-height: 1.6; color: #3f3f46; }',
      '.pl-markdown p { margin: 0 0 8px; }',
      '.pl-markdown p:last-child { margin-bottom: 0; }',
      '.pl-markdown h3, .pl-markdown h4 { margin: 10px 0 6px; font-size: 13px; font-weight: 600; color: #09090b; }',
      '.pl-markdown ul { margin: 0 0 8px; padding-left: 18px; }',
      '.pl-markdown li { margin-bottom: 4px; }',
      '.pl-markdown code { background: #f4f4f5; padding: 1px 5px; border-radius: 5px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; color: #18181b; }',
      '.pl-markdown a { color: var(--pl-brand); text-decoration: underline; text-underline-offset: 2px; }',
      '.pl-reactions { display: flex; align-items: center; gap: 6px; margin-top: 12px; padding-top: 10px; border-top: 1px solid #f4f4f5; }',
      '.pl-react-btn {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 5px;',
      '  padding: 4px 10px;',
      '  border-radius: 9999px;',
      '  border: 1px solid #e4e4e7;',
      '  background: #fafafa;',
      '  color: #3f3f46;',
      '  font-family: inherit;',
      '  font-size: 12px;',
      '  font-weight: 500;',
      '  cursor: pointer;',
      '  transition: background-color 120ms ease, border-color 120ms ease, transform 120ms ease;',
      '}',
      '.pl-react-btn:hover { background: #f4f4f5; }',
      '.pl-react-btn:active { transform: scale(0.96); }',
      '.pl-react-btn.is-active { background: #eef2ff; border-color: var(--pl-brand); color: #09090b; font-weight: 600; }',
      '.pl-footer {',
      '  padding: 12px 20px;',
      '  border-top: 1px solid #f4f4f5;',
      '  background: #ffffff;',
      '  text-align: center;',
      '  font-size: 11px;',
      '  color: #71717a;',
      '}',
      '.pl-footer a { color: #52525b; text-decoration: none; font-weight: 500; }',
      '.pl-footer a:hover { color: #09090b; text-decoration: underline; }',
    ].join('\n');
  }

  function initWidget() {
    if (document.getElementById(HOST_ID) || !document.body) {
      return;
    }

    var host = document.createElement('div');
    host.id = HOST_ID;
    var shadow = host.attachShadow({ mode: 'open' });

    var styleEl = document.createElement('style');
    styleEl.textContent = buildStyles();
    shadow.appendChild(styleEl);

    var launcher = document.createElement('button');
    launcher.type = 'button';
    launcher.className = 'pl-launcher';
    launcher.setAttribute('aria-expanded', 'false');
    launcher.setAttribute('aria-haspopup', 'dialog');
    launcher.innerHTML =
      '<svg class="pl-launcher-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z"/>' +
      '</svg>' +
      "<span>What's new</span>" +
      '<span class="pl-unread-dot" hidden aria-label="Unread updates"></span>';

    var unreadDot = launcher.querySelector('.pl-unread-dot');

    var backdrop = document.createElement('div');
    backdrop.className = 'pl-backdrop';

    var drawer = document.createElement('aside');
    drawer.className = 'pl-drawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', 'Product changelog');
    drawer.innerHTML =
      '<div class="pl-accent-bar"></div>' +
      '<div class="pl-header">' +
      '  <div class="pl-header-left">' +
      '    <div class="pl-avatar">P</div>' +
      '    <div class="pl-title-wrap">' +
      '      <h2 class="pl-title">Changelog</h2>' +
      '      <p class="pl-subtitle">Latest product updates</p>' +
      '    </div>' +
      '  </div>' +
      '  <button type="button" class="pl-close" aria-label="Close changelog">&times;</button>' +
      '</div>' +
      '<div class="pl-body"></div>' +
      '<div class="pl-footer">' +
      '  Powered by <a href="' +
      escapeHtml(apiBase) +
      '" target="_blank" rel="noopener noreferrer">PulseLog</a>' +
      '</div>';

    var avatarEl = drawer.querySelector('.pl-avatar');
    var titleEl = drawer.querySelector('.pl-title');
    var closeBtn = drawer.querySelector('.pl-close');
    var bodyEl = drawer.querySelector('.pl-body');

    shadow.appendChild(launcher);
    shadow.appendChild(backdrop);
    shadow.appendChild(drawer);
    document.body.appendChild(host);

    function applyBrandTheme() {
      var brand = sanitizeHexColor(state.workspace.brand_color);
      var contrast = getContrastColor(brand);
      host.style.setProperty('--pl-brand', brand);
      host.style.setProperty('--pl-brand-text', contrast);
      var workspaceName = state.workspace.name || 'Changelog';
      titleEl.textContent = workspaceName;
      avatarEl.textContent = workspaceName.trim().charAt(0).toUpperCase() || 'P';
    }

    function updateUnreadIndicator() {
      if (state.hasUnread) {
        unreadDot.removeAttribute('hidden');
      } else {
        unreadDot.setAttribute('hidden', '');
      }
    }

    function markLatestAsSeen() {
      if (state.posts.length > 0) {
        writeStorage(SEEN_KEY, state.posts[0].id);
      }
      state.hasUnread = false;
      updateUnreadIndicator();
    }

    function setOpen(nextOpen) {
      state.open = nextOpen;
      launcher.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
      if (nextOpen) {
        backdrop.classList.add('is-open');
        drawer.classList.add('is-open');
        markLatestAsSeen();
        closeBtn.focus();
      } else {
        backdrop.classList.remove('is-open');
        drawer.classList.remove('is-open');
        launcher.focus();
      }
    }

    function renderPosts() {
      if (state.loading) {
        bodyEl.innerHTML =
          '<div class="pl-state-box">Loading updates&hellip;</div>';
        return;
      }

      if (state.error) {
        bodyEl.innerHTML =
          '<div class="pl-state-box">' +
          '<div>' +
          escapeHtml(state.error) +
          '</div>' +
          '<button type="button" class="pl-retry">Try again</button>' +
          '</div>';
        var retryBtn = bodyEl.querySelector('.pl-retry');
        if (retryBtn) {
          retryBtn.addEventListener('click', fetchChangelog);
        }
        return;
      }

      if (!state.posts.length) {
        bodyEl.innerHTML =
          '<div class="pl-state-box">No updates published yet. Check back soon!</div>';
        return;
      }

      var listEl = document.createElement('div');
      listEl.className = 'pl-post-list';

      for (var i = 0; i < state.posts.length; i++) {
        var post = state.posts[i];
        var article = document.createElement('article');
        article.className = 'pl-post';

        var formattedDate = formatDate(post.published_at);
        article.innerHTML =
          '<div class="pl-post-meta">' +
          '  <span class="' +
          getTagClass(post.tag) +
          '">' +
          escapeHtml(post.tag) +
          '</span>' +
          (formattedDate
            ? '<span class="pl-date">' + escapeHtml(formattedDate) + '</span>'
            : '') +
          '</div>' +
          '<h3 class="pl-post-title">' +
          escapeHtml(post.title) +
          '</h3>' +
          '<div class="pl-markdown">' +
          renderMarkdown(post.body_markdown) +
          '</div>';

        var reactionsBar = document.createElement('div');
        reactionsBar.className = 'pl-reactions';

        for (var j = 0; j < EMOJIS.length; j++) {
          (function (currentPost, emoji) {
            var count =
              (currentPost.reactions && currentPost.reactions[emoji]) || 0;
            var userReactions = currentPost.user_reactions || [];
            var isActive = userReactions.indexOf(emoji) !== -1;

            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'pl-react-btn' + (isActive ? ' is-active' : '');
            btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
            btn.textContent = emoji + ' ' + count;

            btn.addEventListener('click', function () {
              toggleReaction(currentPost, emoji);
            });

            reactionsBar.appendChild(btn);
          })(post, EMOJIS[j]);
        }

        article.appendChild(reactionsBar);
        listEl.appendChild(article);
      }

      bodyEl.innerHTML = '';
      bodyEl.appendChild(listEl);
    }

    function toggleReaction(post, emoji) {
      var prevCounts = Object.assign({}, post.reactions || {});
      var prevUserReactions = (post.user_reactions || []).slice();
      var activeIdx = prevUserReactions.indexOf(emoji);
      var nextUserReactions = prevUserReactions.slice();
      var nextCounts = Object.assign({}, prevCounts);

      if (activeIdx !== -1) {
        nextUserReactions.splice(activeIdx, 1);
        nextCounts[emoji] = Math.max(0, (nextCounts[emoji] || 0) - 1);
      } else {
        nextUserReactions.push(emoji);
        nextCounts[emoji] = (nextCounts[emoji] || 0) + 1;
      }

      // Optimistic update
      post.reactions = nextCounts;
      post.user_reactions = nextUserReactions;
      renderPosts();

      fetch(apiBase + '/api/v1/react', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          post_id: post.id,
          visitor_hash: state.visitorId,
          emoji: emoji,
        }),
      })
        .then(function (res) {
          if (!res.ok) {
            throw new Error('Reaction failed');
          }
          return res.json();
        })
        .then(function (data) {
          if (data && data.reactions) {
            post.reactions = data.reactions;
          }
          if (data && Array.isArray(data.user_reactions)) {
            post.user_reactions = data.user_reactions;
          }
          renderPosts();
        })
        .catch(function () {
          // Revert optimistic update on failure
          post.reactions = prevCounts;
          post.user_reactions = prevUserReactions;
          renderPosts();
        });
    }

    function fetchChangelog() {
      state.loading = true;
      state.error = null;
      renderPosts();

      var url =
        apiBase +
        '/api/v1/changelog?key=' +
        encodeURIComponent(publicKey) +
        '&visitor=' +
        encodeURIComponent(state.visitorId);

      fetch(url)
        .then(function (res) {
          return res.json().then(function (json) {
            if (!res.ok) {
              throw new Error(
                (json && json.error) || 'Failed to load changelog.'
              );
            }
            return json;
          });
        })
        .then(function (data) {
          state.loading = false;
          state.workspace = (data && data.workspace) || state.workspace;
          state.posts = (data && Array.isArray(data.posts) && data.posts) || [];

          applyBrandTheme();

          if (state.posts.length > 0) {
            var newestId = state.posts[0].id;
            var seenId = readStorage(SEEN_KEY);
            if (state.open) {
              writeStorage(SEEN_KEY, newestId);
              state.hasUnread = false;
            } else {
              state.hasUnread = seenId !== newestId;
            }
          } else {
            state.hasUnread = false;
          }

          updateUnreadIndicator();
          renderPosts();
        })
        .catch(function (err) {
          state.loading = false;
          state.error =
            (err && err.message) || 'Unable to load changelog updates.';
          renderPosts();
        });
    }

    launcher.addEventListener('click', function () {
      setOpen(!state.open);
    });

    closeBtn.addEventListener('click', function () {
      setOpen(false);
    });

    backdrop.addEventListener('click', function () {
      setOpen(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && state.open) {
        setOpen(false);
      }
    });

    applyBrandTheme();
    fetchChangelog();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWidget);
  } else {
    initWidget();
  }
})();

(() => {
  'use strict';

  const MODE_KEY = 'classo.mode';
  const MODES = ['class', 'sequence', 'architecture'];
  const workspaces = {
    class: document.getElementById('classWorkspace'),
    sequence: document.getElementById('sequenceWorkspace'),
    architecture: document.getElementById('architectureWorkspace')
  };
  const controls = {
    class: document.getElementById('classControls'),
    sequence: document.getElementById('seqControls'),
    architecture: document.getElementById('archControls')
  };
  const switchEl = document.querySelector('.mode-switch');
  const tabs = [...document.querySelectorAll('.mode-tab')];

  let current = null;

  function readMode() {
    try {
      const stored = localStorage.getItem(MODE_KEY);
      return MODES.includes(stored) ? stored : 'class';
    } catch (error) {
      return 'class';
    }
  }

  function closeMenus() {
    document.querySelectorAll('.menu').forEach((menu) => {
      menu.hidden = true;
    });
    document.querySelectorAll('[aria-haspopup="menu"]').forEach((button) => {
      button.setAttribute('aria-expanded', 'false');
    });
  }

  function setMode(mode, options = {}) {
    const next = MODES.includes(mode) ? mode : 'class';
    if (next === current && !options.force) return;

    current = next;
    document.body.dataset.mode = next;

    for (const key of MODES) {
      const workspace = workspaces[key];
      const active = key === next;

      if (workspace) {
        workspace.classList.toggle('is-inactive', !active);
        workspace.setAttribute('aria-hidden', String(!active));
      }
      if (controls[key]) {
        controls[key].hidden = !active;
      }
    }

    tabs.forEach((tab) => {
      const active = tab.dataset.mode === next;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });

    closeMenus();

    try {
      localStorage.setItem(MODE_KEY, next);
    } catch (error) {
      /* 忽略存储不可用的情况 */
    }

    window.dispatchEvent(new CustomEvent('classo:modechange', { detail: { mode: next } }));
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => setMode(tab.dataset.mode));
  });

  if (switchEl) {
    switchEl.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const index = tabs.findIndex((tab) => tab.dataset.mode === current);
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      const next = tabs[(index + direction + tabs.length) % tabs.length];
      if (!next) return;
      setMode(next.dataset.mode);
      next.focus();
    });
  }

  setMode(readMode(), { force: true });

  window.ClassoShell = {
    get mode() {
      return current;
    },
    setMode
  };
})();

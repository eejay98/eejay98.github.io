// Dark/light switch and the "Show all publications" button.
(function () {
  var root = document.documentElement;
  var theme = document.getElementById('theme-toggle');

  function isDark() { return root.getAttribute('data-theme') === 'dark'; }
  function label() { theme.textContent = isDark() ? 'Light' : 'Dark'; }

  theme.addEventListener('click', function () {
    var next = isDark() ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    label();
  });
  label();

  var link = document.getElementById('pubs-toggle');
  var list = document.getElementById('pubs');
  if (!link || !list) return;

  // The link works on its own; with JavaScript it becomes a button that opens the list in place.
  var toggle = document.createElement('button');
  var closed = link.textContent;
  toggle.type = 'button';
  toggle.id = link.id;
  toggle.className = link.className;
  toggle.textContent = closed;
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', list.id);
  toggle.addEventListener('click', function () {
    var open = !list.classList.toggle('selected-only');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Show selected only' : closed;
  });
  link.replaceWith(toggle);
})();

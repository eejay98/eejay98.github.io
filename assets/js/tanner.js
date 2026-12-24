// Interactive Tanner graph of the Steane [[7,1,3]] code on the home page.
//
// X checks and Z checks share the Hamming(7,4) parity-check rows, and qubit q appears in
// row r exactly when bit r of q is set. So the syndrome of a single error, read as a
// binary number, is the index of the qubit to correct.
(function () {
  var svg = document.getElementById('graph');
  if (!svg) return;

  var ROWS = [[1, 3, 5, 7], [2, 3, 6, 7], [4, 5, 6, 7]];
  var NS = 'http://www.w3.org/2000/svg';
  var status = document.getElementById('graph-status');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Error on each qubit, indexed 1..7. The page opens with an X error on qubit 3.
  var X = [0, 0, 0, 1, 0, 0, 0, 0];
  var Z = [0, 0, 0, 0, 0, 0, 0, 0];
  var edges = [], checks = [], qubits = [], busy = false;

  function el(name, attrs, parent) {
    var node = document.createElementNS(NS, name);
    for (var k in attrs) node.setAttribute(k, attrs[k]);
    parent.appendChild(node);
    return node;
  }

  function syndrome(errors) {
    var s = 0;
    ROWS.forEach(function (row, i) {
      var parity = 0;
      row.forEach(function (q) { parity ^= errors[q]; });
      if (parity) s |= 1 << i;
    });
    return s;
  }

  // Drawn at the real pixel width, so circles and labels keep their size on small screens.
  function build() {
    var W = svg.clientWidth || 1000, small = W < 620;
    var R = small ? 17 : 25, S = small ? 24 : 32;
    var H = small ? 330 : 350, top = small ? 40 : 26, bottom = H - top, mid = H / 2;
    function qx(q) { return R + 4 + (q - 1) * (W - 2 * (R + 4)) / 6; }
    function cx(i) { return W * [0.2, 0.5, 0.8][i]; }

    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('height', H);
    svg.innerHTML = '';
    edges = []; checks = []; qubits = [];

    var edgeLayer = el('g', {}, svg);
    ['X', 'Z'].forEach(function (type) {
      var y = type === 'X' ? top : bottom, half = (mid + y) / 2;
      ROWS.forEach(function (row, i) {
        row.forEach(function (q) {
          var d = 'M' + qx(q) + ' ' + mid + 'C' + qx(q) + ' ' + half + ' ' + cx(i) + ' ' + half + ' ' + cx(i) + ' ' + y;
          var line = el('path', { 'class': 'edge', d: d }, edgeLayer);
          var message = el('path', { 'class': 'message', d: d }, edgeLayer);
          message.style.setProperty('--len', Math.round(message.getTotalLength()) + 'px');
          edges.push({ type: type, row: i, q: q, line: line, message: message });
        });
      });
    });

    ['X', 'Z'].forEach(function (type) {
      var y = type === 'X' ? top : bottom;
      ROWS.forEach(function (row, i) {
        checks.push({ type: type, row: i, node: el('rect', { 'class': 'check', x: cx(i) - S / 2, y: y - S / 2, width: S, height: S }, svg) });
      });
      var labelY = type === 'X' ? top + (small ? -22 : 5) : bottom + (small ? 32 : 5);
      el('text', { 'class': 'check-label', x: 0, y: labelY, 'font-size': small ? 13 : 15 }, svg).textContent = type + ' checks';
    });

    for (var q = 1; q <= 7; q++) addQubit(q, qx(q), mid, R, small);
    draw();
  }

  function addQubit(q, x, y, R, small) {
    var g = el('g', { 'class': 'qubit', role: 'button', tabindex: 0 }, svg);
    var k = R * Math.SQRT1_2;
    el('circle', { 'class': 'focus', cx: x, cy: y, r: R + (small ? 5 : 8) }, g);
    el('circle', { 'class': 'node', cx: x, cy: y, r: R }, g);
    el('path', { 'class': 'half', d: 'M' + (x + k) + ' ' + (y - k) + 'A' + R + ' ' + R + ' 0 0 1 ' + (x - k) + ' ' + (y + k) + 'Z' }, g);
    var text = el('text', { x: x, y: y, 'font-size': small ? 16 : 21 }, g);

    // none -> X -> Z -> both (Y) -> none
    function cycle() {
      if (busy) return;
      var s = (X[q] + 2 * Z[q] + 1) % 4;
      X[q] = s & 1;
      Z[q] = s >> 1;
      draw();
      report();
    }
    g.addEventListener('click', cycle);
    g.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cycle(); }
    });
    qubits[q] = { group: g, text: text };
  }

  // X errors trip Z checks and Z errors trip X checks; colour follows the error type.
  function draw() {
    var sx = syndrome(X), sz = syndrome(Z);
    edges.forEach(function (e) {
      var on = e.type === 'Z' ? X[e.q] : Z[e.q];
      e.line.setAttribute('class', 'edge' + (on ? (e.type === 'Z' ? ' x' : ' z') : ''));
      if (on) e.line.parentNode.insertBefore(e.line, e.line.parentNode.lastChild);
    });
    checks.forEach(function (c) {
      var on = ((c.type === 'Z' ? sx : sz) >> c.row) & 1;
      c.node.setAttribute('class', 'check' + (on ? (c.type === 'Z' ? ' x' : ' z') : ''));
    });
    for (var q = 1; q <= 7; q++) {
      var name = X[q] && Z[q] ? 'Y' : X[q] ? 'X' : Z[q] ? 'Z' : '';
      qubits[q].group.setAttribute('class', 'qubit ' + name.toLowerCase());
      qubits[q].group.setAttribute('aria-label', 'Qubit ' + q + (name ? ', ' + name + ' error' : ', no error'));
      qubits[q].text.textContent = name;
    }
  }

  function wrongQubits() {
    return [1, 2, 3, 4, 5, 6, 7].filter(function (q) { return X[q] || Z[q]; });
  }

  function report() {
    var wrong = wrongQubits(), lit = 0;
    [syndrome(X), syndrome(Z)].forEach(function (s) { for (; s; s >>= 1) lit += s & 1; });
    if (!wrong.length) {
      status.textContent = 'No errors. Tap a qubit to add one: X, then Z, then both.';
    } else if (!lit) {
      status.textContent = 'Errors on ' + wrong.length + ' qubits, but every check passes. The code cannot see this pattern.';
    } else {
      status.textContent = (wrong.length === 1 ? 'Qubit ' + wrong[0] + ' has an error, so ' : wrong.length + ' qubits have errors, and ') +
        lit + (lit === 1 ? ' check lights up.' : ' checks light up.');
    }
  }

  function weight(errors) { return errors.reduce(function (a, b) { return a + b; }, 0); }

  function decode() {
    if (busy) return;
    var before = wrongQubits().length;
    if (!before) { report(); return; }

    var sx = syndrome(X), sz = syndrome(Z);
    busy = true;
    status.textContent = 'Reading the checks…';
    edges.forEach(function (e) {
      if (((e.type === 'Z' ? sx : sz) >> e.row) & 1) e.message.setAttribute('class', 'message run');
    });

    setTimeout(function () {
      edges.forEach(function (e) { e.message.setAttribute('class', 'message'); });
      if (sx) X[sx] ^= 1;
      if (sz) Z[sz] ^= 1;
      // Every check passes now. What is left is harmless (a stabilizer) if its weight is
      // even, and a logical error if its weight is odd.
      var fooled = weight(X) % 2 || weight(Z) % 2;
      if (!fooled) { X.fill(0); Z.fill(0); }
      busy = false;
      draw();
      status.textContent = fooled ? 'Decoder fooled: too many errors for a distance-3 code, so a logical error remains.'
        : before === 1 ? 'Corrected. One error is always recoverable here. Try two.'
        : 'Corrected.';
    }, still ? 0 : 760);
  }

  function addNoise() {
    if (busy) return;
    X.fill(0);
    Z.fill(0);
    for (var n = 1 + Math.floor(Math.random() * 2); n > 0; n--) {
      var q = 1 + Math.floor(Math.random() * 7), type = 1 + Math.floor(Math.random() * 3);
      X[q] = type & 1;
      Z[q] = type >> 1;
    }
    draw();
    report();
  }

  document.getElementById('decode').addEventListener('click', decode);
  document.getElementById('noise').addEventListener('click', addNoise);

  var width = 0;
  window.addEventListener('resize', function () {
    if (svg.clientWidth !== width) { width = svg.clientWidth; build(); }
  });
  build();
  width = svg.clientWidth;
  report();
})();

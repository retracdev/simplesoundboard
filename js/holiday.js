/*
 * Holiday decorations for the home hero: snow piled on the logo, snowflakes, a tree hung with
 * the most played sounds as ornaments, and a pile of presents tagged with other sounds.
 * Ornaments and presents are buttons that play their sound, like the leaderboard's.
 *
 * To take the decorations down after the holidays, remove this script from index.html, the
 * xmas-* elements in the hero, and the "Holiday decorations" section of style.css.
 */
(function () {
  'use strict';

  const catalog = window.SOUND_CATALOG;
  const hero = document.querySelector('.hero');
  const treeEl = document.getElementById('xmasTree');
  const giftsEl = document.getElementById('xmasGifts');
  const snowEl = document.getElementById('xmasSnow');
  if (!catalog || !hero || !treeEl || !giftsEl || !snowEl) return;

  const board = window.SoundBoard;
  const soundById = new Map(catalog.sounds.map((sound) => [sound.id, sound]));
  const categoryById = new Map(catalog.categories.map((category) => [category.id, category]));

  // The top of the leaderboard, best first, with short names that fit on an ornament. Spots
  // are [x, y] in the tree drawing's 300 × 400 box, top tier first.
  const ORNAMENTS = [
    ['knocked', 'Knocked'],
    ['oh-my-pc', 'Oh My PC!'],
    ['chance-dumb-dumber', 'Chance'],
    ['windows-xp-error', 'XP Error'],
    ['patrisha', 'Patrisha'],
    ['bethany-i-made-biscuits', 'Biscuits!'],
    ['chug-jug-with-you', 'Chug Jug'],
    ['run-vine', 'Run'],
    ['get-out', 'Get Out!'],
    ['our-pets-heads-are-falling-off', "Pet's Heads"],
    ['metal-pipe-clang', 'Metal Pipe'],
  ];
  const SPOTS = [
    [150, 112],
    [110, 172], [190, 172],
    [72, 226], [150, 226], [228, 226],
    [106, 280], [194, 280],
    [60, 330], [150, 334], [240, 330],
  ];

  // Presents, none of them on the tree. [id, short name, box color, side, ribbon,
  // left, bottom, width, height] with the last four in the pile's 30 × 24 units.
  const GIFTS = [
    ['its-time', "It's Time!", '#ff8360', '#bf4526', '#ffe58a', 0, 0, 11, 8],
    ['jet2holiday', 'Jet2Holiday', '#35d6c8', '#12877c', '#ff7eb6', 11.5, 0, 9, 9.5],
    ['keys-keys-keys', 'Keys Keys Keys', '#ab8fff', '#6442c9', '#93e571', 21, 0, 9, 7],
    ['apple-pay', 'Apple Pay', '#93e571', '#479c2c', '#ff8360', 1.5, 8, 9, 6.5],
    ['thank-you-for-shopping-at-walmart', 'Walmart', '#ffc93c', '#bd8406', '#6442c9', 12.5, 9.5, 8, 6],
    ['taco-bell', 'Taco Bell', '#ff7eb6', '#c0407b', '#f3f0ff', 21.5, 7, 7.5, 5.5],
    ['mr-beast-6000', 'Mr. Beast 6000', '#6fb1ff', '#2f6fc2', '#ffc93c', 2.5, 14.5, 7.5, 5.5],
    ['mlg-airhorn', 'Airhorn', '#ff8360', '#bf4526', '#93e571', 13.5, 15.5, 6.5, 5],
  ];

  const MAX_TREE = 340; // px wide
  const MIN_TREE = 200;
  const MAX_GIFTS = 340;
  const MIN_GIFTS = 210;
  const GAP = 24; // px kept clear between a decoration and the centered content

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function soundButton(sound, className, label) {
    const button = el('button', className);
    button.type = 'button';
    button.dataset.play = sound.id;
    button.title = sound.name;
    button.setAttribute('aria-label', 'Play ' + sound.name);
    if (label) button.append(label);
    return button;
  }

  // ---------- Snow on the logo ----------

  // Where the top of each glyph sits, in em from the top of its letter box, and how far in
  // the snow stays from each side. Measured from Bagel Fat One: with the title's line-height,
  // the baseline is .926em down, caps reach .2em, the x-height .403em, ascenders about .16em.
  const CAPS = {
    S: [[.2, 22, 18]],
    i: [[.21, 14, 14]],
    m: [[.4, 8, 8]],
    p: [[.4, 10, 18]],
    l: [[.16, 14, 14]],
    e: [[.39, 18, 16]],
    o: [[.39, 18, 18]],
    u: [[.4, 9, 56], [.4, 56, 9]],
    n: [[.4, 10, 10]],
    b: [[.16, 9, 52], [.39, 44, 14]],
    d: [[.16, 52, 9], [.39, 14, 44]],
    a: [[.39, 16, 14]],
    r: [[.4, 10, 26]],
  };

  function snowTheLogo() {
    document.querySelectorAll('#titleArt .letter').forEach((letter) => {
      const caps = CAPS[letter.textContent];
      if (!caps) return;
      letter.classList.add('has-snow');
      caps.forEach(([top, left, right], i) => {
        const cap = el('span', 'snowcap');
        cap.setAttribute('aria-hidden', 'true');
        cap.style.setProperty('--top', top + 'em');
        cap.style.setProperty('--left', left + '%');
        cap.style.setProperty('--right', right + '%');
        cap.style.setProperty('--lean', (i % 2 ? 1 : -1) * ((letter.style.getPropertyValue('--i') % 3) + 1) + 'deg');
        letter.appendChild(cap);
      });
    });
  }

  // ---------- Falling snow ----------

  function buildSnowfall() {
    let seed = 7;
    const random = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 40; i++) {
      const flake = el('span', 'xmas-flake');
      const { style } = flake;
      style.setProperty('--x', (random() * 100).toFixed(2) + '%');
      style.setProperty('--s', (2.5 + random() * 4.5).toFixed(1) + 'px');
      style.setProperty('--t', (9 + random() * 10).toFixed(1) + 's');
      style.setProperty('--w', (-random() * 19).toFixed(1) + 's');
      style.setProperty('--sway', ((random() - .5) * 60).toFixed(0) + 'px');
      style.setProperty('--o', (.35 + random() * .55).toFixed(2));
      snowEl.appendChild(flake);
    }
  }

  // ---------- The tree ----------

  const SVG_NS = 'http://www.w3.org/2000/svg';

  function svg(tag, attributes) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.entries(attributes).forEach(([name, value]) => node.setAttribute(name, value));
    return node;
  }

  function tier(top, base, half) {
    return 'M150 ' + top + 'L' + (150 + half) + ' ' + base + 'Q150 ' + (base + 16) + ' ' + (150 - half) + ' ' + base + 'Z';
  }

  function buildTree() {
    const drawing = svg('svg', { class: 'xmas-tree__art', viewBox: '0 0 300 400', 'aria-hidden': 'true' });
    drawing.append(
      svg('rect', { x: 132, y: 340, width: 36, height: 52, rx: 6, fill: '#8a4b2a' }),
      svg('rect', { x: 132, y: 384, width: 36, height: 8, rx: 4, fill: '#5e301a' }),
    );
    // Bottom tier first, so each tier above overlaps the one below. The dark copy underneath
    // extrudes them like the keys and letters.
    [[180, 352, 140], [92, 252, 106], [34, 150, 70]].forEach(([top, base, half]) => {
      drawing.append(
        svg('path', { d: tier(top, base, half), transform: 'translate(0 9)', fill: '#1f6b3a', stroke: '#1f6b3a', 'stroke-width': 16, 'stroke-linejoin': 'round' }),
        svg('path', { d: tier(top, base, half), fill: '#2f9a55', stroke: '#2f9a55', 'stroke-width': 16, 'stroke-linejoin': 'round' }),
        svg('path', { d: 'M' + (150 - half * .7) + ' ' + (base - 6) + 'Q150 ' + (base + 6) + ' ' + (150 + half * .7) + ' ' + (base - 6), fill: 'none', stroke: '#3fb86a', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: .55 }),
      );
    });
    // Strings of lights, one per tier.
    const lights = svg('g', { class: 'xmas-tree__lights' });
    [[62, 124, 52], [118, 222, 86], [210, 318, 118]].forEach(([from, to, half], row) => {
      for (let i = 0; i <= 8; i++) {
        const t = i / 8;
        const x = 150 - half + t * half * 2;
        const y = from + (to - from) * (1 - Math.pow(2 * t - 1, 2)) * .35 + (to - from) * .55 * t;
        const bulb = svg('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 4.2 });
        bulb.style.setProperty('--c', ['#ffc93c', '#ff7eb6', '#35d6c8', '#ab8fff', '#ff8360'][(i + row) % 5]);
        bulb.style.setProperty('--w', -((i * 3 + row) % 7) * .35 + 's');
        lights.appendChild(bulb);
      }
    });
    drawing.append(lights);
    // The star.
    const star = [];
    for (let i = 0; i < 10; i++) {
      const angle = -Math.PI / 2 + i * Math.PI / 5;
      const radius = i % 2 ? 11 : 25;
      star.push((150 + Math.cos(angle) * radius).toFixed(1) + ' ' + (30 + Math.sin(angle) * radius).toFixed(1));
    }
    const points = 'M' + star.join('L') + 'Z';
    drawing.append(
      svg('path', { d: points, transform: 'translate(0 4)', fill: '#bd8406', stroke: '#bd8406', 'stroke-width': 5, 'stroke-linejoin': 'round' }),
      svg('path', { class: 'xmas-tree__star', d: points, fill: '#ffc93c', stroke: '#ffc93c', 'stroke-width': 5, 'stroke-linejoin': 'round' }),
    );
    treeEl.appendChild(drawing);

    ORNAMENTS.forEach(([id, label], i) => {
      const sound = soundById.get(id);
      const spot = SPOTS[i];
      if (!sound || !spot) return;
      const category = categoryById.get(sound.category) || { color: '#ab8fff', side: '#6442c9' };
      const face = el('span', 'xmas-ornament__face', label);
      const ornament = soundButton(sound, 'xmas-ornament', face);
      ornament.prepend(el('span', 'xmas-ornament__cap'));
      const { style } = ornament;
      style.setProperty('--x', (spot[0] / 3).toFixed(2) + '%');
      style.setProperty('--y', (spot[1] / 4).toFixed(2) + '%');
      style.setProperty('--c', category.color);
      style.setProperty('--d', category.side);
      style.setProperty('--w', -(i * .7) + 's');
      treeEl.appendChild(ornament);
    });
  }

  // ---------- The presents ----------

  function buildGifts() {
    GIFTS.forEach(([id, label, color, side, ribbon, left, bottom, width, height], i) => {
      const sound = soundById.get(id);
      if (!sound) return;
      const tag = el('span', 'xmas-gift__tag', label);
      const gift = soundButton(sound, 'xmas-gift', tag);
      gift.prepend(el('span', 'xmas-gift__bow'));
      if (sound.isNew) tag.prepend(el('span', 'xmas-gift__new', 'NEW'));
      const { style } = gift;
      style.setProperty('--left', left + 'em');
      style.setProperty('--bottom', bottom + 'em');
      style.setProperty('--width', width + 'em');
      style.setProperty('--height', height + 'em');
      style.setProperty('--c', color);
      style.setProperty('--d', side);
      style.setProperty('--r', ribbon);
      style.setProperty('--tilt', [-1.5, 1, -.5, 2, -2, 1.5, -1, 2.5][i % 8] + 'deg');
      giftsEl.appendChild(gift);
    });
  }

  // ---------- Fitting them beside the logo ----------

  // The tree stands on the left, above the GitHub button, and the presents sit on the ribbon
  // on the right. Both take the room beside the centered content, and hide when there isn't
  // enough of it.
  function place() {
    const heroBox = hero.getBoundingClientRect();
    if (!heroBox.width) return;
    let left = heroBox.right;
    let right = heroBox.left;
    hero.querySelectorAll('.title__line, .motd[data-fit="yes"], .hero__tag, .changelog-pill, .presence').forEach((node) => {
      if (node.hidden) return;
      const box = node.getBoundingClientRect();
      if (!box.width) return;
      // The title lines and tag span the hero; measure their text instead.
      const range = node.classList.contains('hero__tag') ? document.createRange() : null;
      let edges = box;
      if (range) {
        range.selectNodeContents(node);
        edges = range.getBoundingClientRect();
      } else if (node.classList.contains('title__line')) {
        const letters = node.querySelectorAll('.letter');
        if (letters.length) {
          edges = {
            left: letters[0].getBoundingClientRect().left,
            right: letters[letters.length - 1].getBoundingClientRect().right,
          };
        }
      }
      left = Math.min(left, edges.left);
      right = Math.max(right, edges.right);
    });
    const gutter = parseFloat(getComputedStyle(hero.querySelector('.title')).paddingLeft) || 16;

    const github = hero.querySelector('.github-link');
    const ribbon = hero.querySelector('.ribbon');
    const top = parseFloat(getComputedStyle(hero).paddingTop) || 28;
    const floor = (github ? github.getBoundingClientRect().top : heroBox.bottom) - heroBox.top - 14;
    const ribbonTop = (ribbon ? ribbon.getBoundingClientRect().top : heroBox.bottom) - heroBox.top + 4;

    // The tree is 3:4 and must fit between the top of the hero and the GitHub button.
    const treeRoom = left - heroBox.left - gutter - GAP;
    const treeWidth = Math.min(MAX_TREE, treeRoom, (floor - top) * .75);
    treeEl.hidden = treeWidth < MIN_TREE;
    if (!treeEl.hidden) {
      treeEl.style.setProperty('--size', treeWidth + 'px');
      treeEl.style.left = gutter + Math.max(0, (treeRoom - treeWidth) / 2) + 'px';
      treeEl.style.top = Math.max(top, floor - treeWidth * 4 / 3) + 'px';
    }

    // The pile is 30 × 24 units, and its bows reach a little higher.
    const giftRoom = heroBox.right - right - gutter - GAP;
    const giftWidth = Math.min(MAX_GIFTS, giftRoom, (ribbonTop - top) * 30 / 26);
    giftsEl.hidden = giftWidth < MIN_GIFTS;
    if (!giftsEl.hidden) {
      giftsEl.style.setProperty('--size', giftWidth + 'px');
      giftsEl.style.right = gutter + Math.max(0, (giftRoom - giftWidth) / 2) + 'px';
      giftsEl.style.top = (ribbonTop - giftWidth * 24 / 30) + 'px';
    }
  }

  // ---------- Playing ----------

  function paint(id) {
    document.querySelectorAll('.xmas-ornament[data-play], .xmas-gift[data-play]').forEach((button) => {
      if (id && button.dataset.play !== id) return;
      button.classList.toggle('is-playing', Boolean(board && board.isPlaying(button.dataset.play)));
    });
  }

  function onClick(event) {
    const button = event.target.closest('[data-play]');
    if (!button || !board) return;
    const id = button.dataset.play;
    if (board.isPlaying(id)) board.stop(id);
    else board.play(id, button);
  }

  snowTheLogo();
  buildSnowfall();
  buildTree();
  buildGifts();
  treeEl.addEventListener('click', onClick);
  giftsEl.addEventListener('click', onClick);
  if (board && board.onPlayback) board.onPlayback((id) => paint(id));

  let queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      place();
    });
  }
  place();
  window.addEventListener('resize', schedule);
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(hero);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
}());

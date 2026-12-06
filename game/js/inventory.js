// inventory.js — the inventory strip along the bottom of the screen.
// Click an item to select it (it lifts and glows), click it again or press
// Esc to put it away, then click a hotspot to use the selected item there.
// Number keys 1-4 select slots directly.

var Inventory = (function () {
  var items = [];
  var selected = -1;
  var STRIP = { x: 24, y: 404, w: 1232, h: 62 };

  function reset(starting) {
    items = starting.slice();
    selected = -1;
  }

  function add(item) {
    if (items.indexOf(item) < 0) items.push(item);
  }

  function remove(item) {
    var i = items.indexOf(item);
    if (i >= 0) items.splice(i, 1);
    if (selected >= items.length) selected = -1;
  }

  function has(item) { return items.indexOf(item) >= 0; }

  function list() { return items.slice(); }

  function selectedItem() {
    return selected >= 0 && selected < items.length ? items[selected] : null;
  }

  function select(index) {
    if (index < 0 || index >= items.length) return false;
    selected = (selected === index) ? -1 : index;
    AudioBank.click();
    return true;
  }

  function deselect() { selected = -1; }

  function slotAt(px, py) {
    if (py < STRIP.y || py > STRIP.y + STRIP.h) return -1;
    for (var i = 0; i < items.length; i++) {
      var x = STRIP.x + 14 + i * 66;
      if (px >= x && px <= x + 56) return i;
    }
    return -1;
  }

  function inStrip(px, py) {
    return px >= STRIP.x && px <= STRIP.x + STRIP.w && py >= STRIP.y && py <= STRIP.y + STRIP.h;
  }

  function drawIcon(ctx, item, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#3a2f16';
    ctx.fillStyle = '#e8d9ac';
    if (item === 'flint') {
      // Flint striker: a grey shard and a steel bar, crossed.
      ctx.fillStyle = '#8d8d99';
      ctx.beginPath();
      ctx.moveTo(-14, 8); ctx.lineTo(-2, -12); ctx.lineTo(12, -6); ctx.lineTo(6, 10); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c9a35c';
      ctx.fillRect(-16, 2, 32, 5);
      ctx.strokeRect(-16, 2, 32, 5);
    } else if (item === 'spyglass') {
      // Brass spyglass, angled.
      ctx.rotate(-0.5);
      ctx.fillStyle = '#c9a35c';
      ctx.fillRect(-18, -5, 30, 10);
      ctx.strokeRect(-18, -5, 30, 10);
      ctx.fillStyle = '#7a5c1e';
      ctx.fillRect(12, -7, 8, 14);
      ctx.strokeRect(12, -7, 8, 14);
      ctx.fillStyle = '#bcd8e8';
      ctx.beginPath(); ctx.arc(-18, 0, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (item === 'key') {
      // Brass locker key.
      ctx.fillStyle = '#c9a35c';
      ctx.beginPath(); ctx.arc(-8, 0, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillRect(0, -2, 22, 4);
      ctx.fillRect(14, 2, 4, 7);
      ctx.fillRect(20, 2, 4, 5);
      ctx.beginPath(); ctx.arc(-8, 0, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#241a08'; ctx.fill();
    } else if (item === 'oilcan') {
      // Red oil can with a spout.
      ctx.fillStyle = '#a33327';
      roundRectPath(ctx, -14, -6, 26, 18, 3);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7c241a';
      ctx.beginPath(); ctx.moveTo(12, -2); ctx.lineTo(20, -10); ctx.lineTo(23, -8); ctx.lineTo(14, 2); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c9a35c';
      ctx.fillRect(-6, -12, 10, 6);
      ctx.strokeRect(-6, -12, 10, 6);
    } else if (item === 'oilcan-empty') {
      ctx.fillStyle = '#6e6a63';
      roundRectPath(ctx, -14, -6, 26, 18, 3);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4c4844';
      ctx.beginPath(); ctx.moveTo(12, -2); ctx.lineTo(20, -10); ctx.lineTo(23, -8); ctx.lineTo(14, 2); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c9a35c';
      ctx.fillRect(-6, -12, 10, 6);
      ctx.strokeRect(-6, -12, 10, 6);
    }
    ctx.restore();
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  var NAMES = {
    flint: 'Flint Striker',
    spyglass: 'Brass Spyglass',
    key: 'Brass Key',
    oilcan: 'Oil Can',
    'oilcan-empty': 'Empty Oil Can'
  };

  function nameOf(item) { return NAMES[item] || item; }

  function draw(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(10, 7, 20, 0.94)';
    ctx.fillRect(STRIP.x, STRIP.y, STRIP.w, STRIP.h);
    ctx.strokeStyle = '#5c4d2a';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(STRIP.x, STRIP.y, STRIP.w, STRIP.h);
    ctx.fillStyle = '#c9a35c';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('INVENTORY', STRIP.x + 14, STRIP.y - 14);
    for (var i = 0; i < items.length; i++) {
      var x = STRIP.x + 14 + i * 66;
      var y = STRIP.y + 8;
      var lifted = (i === selected);
      var sy = lifted ? y - 6 : y;
      ctx.fillStyle = lifted ? '#3d2f14' : '#221c33';
      ctx.strokeStyle = lifted ? '#ffd97a' : '#5c4d2a';
      ctx.lineWidth = lifted ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.rect(x, sy, 56, 46);
      ctx.fill();
      ctx.stroke();
      drawIcon(ctx, items[i], x + 28, sy + 23, 1);
      if (lifted) {
        ctx.fillStyle = '#ffd97a';
        ctx.font = 'bold 11px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(nameOf(items[i]), x + 28, STRIP.y + STRIP.h - 6);
      }
    }
    // Hint on the right of the strip.
    ctx.fillStyle = '#8f86ad';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.textAlign = 'right';
    var hint = selectedItem()
      ? 'Using: ' + nameOf(selectedItem()) + ' — click a hotspot, or Esc to put it away'
      : 'Click an item to pick it up';
    ctx.fillText(hint, STRIP.x + STRIP.w - 14, STRIP.y + STRIP.h / 2);
    ctx.restore();
  }

  return {
    reset: reset,
    add: add,
    remove: remove,
    has: has,
    list: list,
    selectedItem: selectedItem,
    select: select,
    deselect: deselect,
    slotAt: slotAt,
    inStrip: inStrip,
    nameOf: nameOf,
    draw: draw,
    STRIP: STRIP
  };
})();

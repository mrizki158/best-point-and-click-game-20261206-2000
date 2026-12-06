// dialogue.js — the dialogue box: a speaker name, a typewriter line, and
// Maren's memory. Maren's lines change with the puzzle stage, so talking
// to her twice never repeats the same advice.

var Dialogue = (function () {
  var active = null; // { speaker, lines, index, shown, done }
  var CHAR_MS = 18;

  function open(speaker, lines) {
    active = { speaker: speaker, lines: lines.slice(), index: 0, shown: 0, done: false };
    AudioBank.talk();
  }

  function close() { active = null; }

  function isOpen() { return active !== null; }

  // Advance: first click finishes the line, next click moves to the next
  // line, and the last click closes the box. Returns true if a line was
  // consumed, so the game loop can swallow the click.
  function advance() {
    if (!active) return false;
    var line = active.lines[active.index];
    if (active.shown < line.length) {
      active.shown = line.length;
      return true;
    }
    active.index++;
    active.shown = 0;
    if (active.index >= active.lines.length) {
      active = null;
      return true;
    }
    AudioBank.talk();
    return true;
  }

  function update(dt) {
    if (!active || active.done) return;
    var line = active.lines[active.index];
    if (active.shown < line.length) {
      active.shown = Math.min(line.length, active.shown + (dt * 1000) / CHAR_MS);
    }
  }

  // Maren remembers: her greeting and advice track the puzzle stage.
  function marenLines(stage) {
    if (stage === 0) {
      return [
        'Wren! Thank the tide you came. The lamp has gone dark, and the Aurora is steering in blind.',
        'Take my locker key — the spare oil can is inside. The lamp drinks a full can, mind you.'
      ];
    }
    if (stage === 1) {
      return ['The locker, child. Brass key, spare oil can. The lamp will not light on good intentions.'];
    }
    if (stage === 2) {
      return ['Good — oil in the lamp. But that wick is soaked from the leak. Work the bellows till she is dry.'];
    }
    if (stage === 3) {
      return ['Dry at last. Now strike your flint on the lens — quick, the ship is nearly on the rocks!'];
    }
    return [
      'There she burns! Look — the Aurora is turning away from the rocks.',
      'You did it, keeper. Emberwick will remember this night.'
    ];
  }

  function draw(ctx) {
    if (!active) return;
    var line = active.lines[active.index];
    var text = line.slice(0, Math.floor(active.shown));
    var boxX = 150, boxY = 296, boxW = 980, boxH = 92;
    ctx.save();
    ctx.fillStyle = 'rgba(12, 8, 24, 0.92)';
    roundRect(ctx, boxX, boxY, boxW, boxH, 10);
    ctx.fill();
    ctx.strokeStyle = '#c9a35c';
    ctx.lineWidth = 2;
    roundRect(ctx, boxX, boxY, boxW, boxH, 10);
    ctx.stroke();
    // Speaker tab.
    ctx.fillStyle = '#c9a35c';
    roundRect(ctx, boxX + 14, boxY - 14, 130, 26, 6);
    ctx.fill();
    ctx.fillStyle = '#241a08';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(active.speaker.toUpperCase(), boxX + 79, boxY - 1);
    // The line itself, wrapped to the box.
    ctx.fillStyle = '#f3ead2';
    ctx.font = '19px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    wrapText(ctx, text, boxX + 22, boxY + 16, boxW - 44, 26);
    // "click to continue" hint.
    if (active.shown >= line.length) {
      ctx.fillStyle = '#c9a35c';
      ctx.font = 'italic 13px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText('click to continue ▸', boxX + boxW - 16, boxY + boxH - 20);
    }
    ctx.restore();
  }

  // Small shared helpers (used by other files too).
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapText(ctx, text, x, y, maxW, lineH) {
    var words = text.split(' ');
    var line = '';
    var yy = y;
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, yy);
        line = words[i];
        yy += lineH;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, yy);
  }

  return {
    open: open,
    close: close,
    isOpen: isOpen,
    advance: advance,
    update: update,
    draw: draw,
    marenLines: marenLines,
    roundRect: roundRect,
    wrapText: wrapText
  };
})();

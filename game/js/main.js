// main.js — the game loop, input, walking, cursor labels, the top bar and
// the ending. Wren walks to the hotspot she is sent to, then uses it —
// walking and using happen as one answer, never as two waits.

(function () {
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var W = 1280, H = 480;

  var wren = { x: 1160, y: 372, facing: -1, walkPhase: 0, walking: false, targetX: 1160 };
  var pending = null; // { hotspotId, item } — acted on when Wren arrives.
  var hover = null;
  var mouse = { x: 0, y: 0, inside: false };
  var beamAngle = -0.5;
  var beamTarget = -0.5;
  var endingShown = false;
  var startTime = Date.now();

  var END_BTN = { x: 540, y: 330, w: 200, h: 44 };

  function verbFor(hotspot, item) {
    if (!hotspot) return '';
    var name = hotspot.label;
    if (item) return 'Use ' + Inventory.nameOf(item) + ' on ' + name;
    if (hotspot.id === 'maren') return 'Talk to Maren';
    if (hotspot.id === 'lens') return 'Examine the Great Lens';
    if (hotspot.id === 'locker') return 'Open the Oil Locker';
    if (hotspot.id === 'bellows') return 'Work the Bellows';
    if (hotspot.id === 'crank') return 'Turn the Brass Crank';
    if (hotspot.id === 'drum') return 'Examine the Oil Drum';
    if (hotspot.id === 'window') return 'Look out at the Storm';
    return 'Use ' + name;
  }

  function canvasPos(ev) {
    var r = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - r.left) * (W / r.width),
      y: (ev.clientY - r.top) * (H / r.height)
    };
  }

  function sendWrenTo(hotspot, item) {
    wren.targetX = hotspot.wx;
    wren.facing = hotspot.wx >= wren.x ? 1 : -1;
    wren.walking = true;
    pending = { hotspotId: hotspot.id, item: item || null };
    AudioBank.unlock();
    AudioBank.startWind();
  }

  function arrive() {
    wren.walking = false;
    if (!pending) return;
    var p = pending;
    pending = null;
    Puzzles.useHotspot(p.hotspotId, p.item);
  }

  function onClick(ev) {
    var p = canvasPos(ev);
    AudioBank.unlock();
    AudioBank.startWind();
    // The ending card's Play Again button.
    if (endingShown) {
      if (p.x >= END_BTN.x && p.x <= END_BTN.x + END_BTN.w &&
          p.y >= END_BTN.y && p.y <= END_BTN.y + END_BTN.h) {
        resetGame();
      }
      return;
    }
    // Dialogue is modal: any click advances it.
    if (Dialogue.isOpen()) {
      Dialogue.advance();
      return;
    }
    // Inventory first: a click on a slot selects the item.
    var slot = Inventory.slotAt(p.x, p.y);
    if (slot >= 0) {
      Inventory.select(slot);
      return;
    }
    var hotspot = Scene.hotspotAt(p.x, p.y);
    if (hotspot) {
      sendWrenTo(hotspot, Inventory.selectedItem());
      return;
    }
    // A click on empty floor walks Wren there.
    if (p.y >= Scene.FLOOR_Y && p.y <= Scene.STRIP_Y) {
      wren.targetX = Math.max(40, Math.min(1240, p.x));
      wren.facing = wren.targetX >= wren.x ? 1 : -1;
      wren.walking = true;
      pending = null;
      AudioBank.click();
    }
  }

  function onMove(ev) {
    var p = canvasPos(ev);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
    if (Dialogue.isOpen() || endingShown) { hover = null; return; }
    hover = Inventory.inStrip(p.x, p.y) ? null : Scene.hotspotAt(p.x, p.y);
    canvas.style.cursor = hover ? 'pointer' : 'default';
  }

  function onKey(ev) {
    if (ev.key === 'Escape') {
      if (Dialogue.isOpen()) { Dialogue.advance(); return; }
      Inventory.deselect();
      return;
    }
    if (ev.key === ' ' || ev.key === 'Enter') {
      if (Dialogue.isOpen()) { Dialogue.advance(); ev.preventDefault(); }
      return;
    }
    var n = parseInt(ev.key, 10);
    if (n >= 1 && n <= 4) Inventory.select(n - 1);
  }

  function resetGame() {
    Puzzles.reset();
    wren.x = 1160;
    wren.targetX = 1160;
    wren.facing = -1;
    wren.walking = false;
    pending = null;
    endingShown = false;
    startTime = Date.now();
    Dialogue.close();
  }

  // --- drawing ------------------------------------------------------------
  function drawTopBar() {
    ctx.save();
    ctx.fillStyle = '#141021';
    ctx.fillRect(0, 0, W, 36);
    ctx.fillStyle = '#c9a35c';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('EMBERWICK LIGHT', 16, 19);
    ctx.fillStyle = '#8f86ad';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Light the lamp before the Aurora reaches the rocks', 640, 19);
    // Five step dots: one lights per puzzle stage.
    var stage = Puzzles.getStage();
    for (var i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(1120 + i * 24, 18, 7, 0, Math.PI * 2);
      ctx.fillStyle = i <= stage ? '#ffd97a' : '#3a3348';
      ctx.fill();
      ctx.strokeStyle = '#c9a35c';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.fillStyle = '#8f86ad';
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(Puzzles.stageName(), 1104, 19);
    ctx.restore();
  }

  function drawCursorLabel() {
    if (!hover || !mouse.inside || Dialogue.isOpen() || endingShown) return;
    var text = verbFor(hover, Inventory.selectedItem());
    ctx.save();
    ctx.font = 'bold 14px Georgia, serif';
    var w = ctx.measureText(text).width + 20;
    var x = Math.max(8, Math.min(W - w - 8, mouse.x + 14));
    var y = Math.max(40, mouse.y - 30);
    ctx.fillStyle = 'rgba(12, 8, 24, 0.92)';
    Dialogue.roundRect(ctx, x, y, w, 26, 6);
    ctx.fill();
    ctx.strokeStyle = '#c9a35c';
    ctx.lineWidth = 1.5;
    Dialogue.roundRect(ctx, x, y, w, 26, 6);
    ctx.stroke();
    ctx.fillStyle = '#ffd97a';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + 10, y + 14);
    ctx.restore();
  }

  function drawEnding() {
    if (!endingShown) return;
    ctx.save();
    ctx.fillStyle = 'rgba(8, 5, 18, 0.72)';
    ctx.fillRect(0, 36, W, 368);
    ctx.fillStyle = '#ffd97a';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('THE AURORA IS SAFE', 640, 150);
    ctx.fillStyle = '#f3ead2';
    ctx.font = 'italic 19px Georgia, serif';
    ctx.fillText('The beam sweeps the storm — the ship turns for open water.', 640, 196);
    ctx.fillText('Emberwick’s light burns again, and the keeper’s apprentice', 640, 224);
    ctx.fillText('has become the keeper.', 640, 252);
    ctx.fillStyle = '#c9a35c';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Lit in ' + Puzzles.getSteps() + ' story steps  ·  click Play Again to keep the lamp', 640, 292);
    ctx.fillStyle = '#a33327';
    Dialogue.roundRect(ctx, END_BTN.x, END_BTN.y, END_BTN.w, END_BTN.h, 8);
    ctx.fill();
    ctx.strokeStyle = '#ffd97a';
    ctx.lineWidth = 2;
    Dialogue.roundRect(ctx, END_BTN.x, END_BTN.y, END_BTN.w, END_BTN.h, 8);
    ctx.stroke();
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText('PLAY AGAIN', 640, END_BTN.y + 23);
    ctx.restore();
  }

  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    var t = now / 1000;

    // Wren walks, then the pending use fires on arrival.
    if (wren.walking) {
      var dx = wren.targetX - wren.x;
      var step = 240 * dt;
      if (Math.abs(dx) <= step) {
        wren.x = wren.targetX;
        arrive();
      } else {
        wren.x += Math.sign(dx) * step;
        wren.walkPhase += dt * 11;
      }
    }

    // The beam sweeps slowly once the lamp is lit.
    if (Puzzles.isLit()) {
      beamTarget = -0.5 + Math.sin(t * 0.35) * 0.45;
      beamAngle += (beamTarget - beamAngle) * dt * 2;
      if (!Dialogue.isOpen() && !endingShown && Puzzles.getStage() === 4) {
        endingShown = true;
      }
    }

    Dialogue.update(dt);

    ctx.clearRect(0, 0, W, H);
    Scene.draw(ctx, t, Puzzles.getStage(), Puzzles.isLit(), beamAngle, hover ? hover.id : null);
    Characters.drawMaren(ctx, 168, 340, t, Puzzles.isLit());
    Characters.drawWren(ctx, wren.x, 372, wren.facing, wren.walkPhase, wren.walking);
    drawTopBar();
    Inventory.draw(ctx);
    Dialogue.draw(ctx);
    drawEnding();
    drawCursorLabel();

    requestAnimationFrame(frame);
  }

  // --- boot ----------------------------------------------------------------
  Puzzles.reset();
  // A ?scene= preset jumps to a real, reachable game state for screenshots.
  // With no preset the game starts clean: the player walks up to Maren and
  // the story begins when they talk to her.
  try {
    var q = new URLSearchParams(window.location.search).get('scene');
    if (q === 'oiled' || q === 'lit' || q === 'start' || q === 'ending') Puzzles.applyScenePreset(q);
  } catch (e) { /* no query string: play from the start */ }

  canvas.addEventListener('click', onClick);
  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('mouseleave', function () { mouse.inside = false; hover = null; });
  canvas.addEventListener('contextmenu', function (ev) {
    ev.preventDefault();
    Inventory.deselect();
  });
  window.addEventListener('keydown', onKey);

  requestAnimationFrame(frame);
})();

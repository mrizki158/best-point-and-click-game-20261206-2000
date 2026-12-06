// scene.js — paints the lamp room of Emberwick lighthouse: dusk sky and
// storm sea through arched windows, stone walls, wooden floor, the great
// Fresnel lens, and every prop. All art is drawn in code; no image files.

var Scene = (function () {
  var W = 1280, H = 480;
  var WALL_TOP = 36, FLOOR_Y = 340, STRIP_Y = 404;

  // Hotspot rectangles, in canvas coordinates. main.js uses these for
  // hover, walking targets and clicks.
  var HOTSPOTS = [
    { id: 'maren',   x: 118, y: 150, w: 100, h: 190, wx: 168, label: 'Old Maren' },
    { id: 'locker',  x: 300, y: 190, w: 120, h: 150, wx: 360, label: 'Oil Locker' },
    { id: 'drum',    x: 448, y: 258, w: 74,  h: 82,  wx: 485, label: 'Oil Drum' },
    { id: 'bellows', x: 560, y: 262, w: 140, h: 78,  wx: 630, label: 'Bellows' },
    { id: 'crank',   x: 725, y: 115, w: 70,  h: 90,  wx: 760, label: 'Brass Crank' },
    { id: 'lens',    x: 890, y: 100, w: 200, h: 240, wx: 990, label: 'Great Lens' },
    { id: 'window',  x: 1120, y: 70, w: 130, h: 230, wx: 1185, label: 'Storm Window' }
  ];

  function hotspotAt(px, py) {
    for (var i = 0; i < HOTSPOTS.length; i++) {
      var h = HOTSPOTS[i];
      if (px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h) return h;
    }
    return null;
  }

  // --- sky, sea and rain, drawn inside a window arch -------------------
  function drawSky(ctx, x, y, w, h, t, lit) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    var sky = ctx.createLinearGradient(0, y, 0, y + h);
    sky.addColorStop(0, '#1c1440');
    sky.addColorStop(0.45, '#4a2a5e');
    sky.addColorStop(0.75, '#b4503f');
    sky.addColorStop(1, '#e8734a');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);
    // Low sun smothered by cloud.
    var sun = ctx.createRadialGradient(x + w * 0.62, y + h * 0.62, 4, x + w * 0.62, y + h * 0.62, 60);
    sun.addColorStop(0, 'rgba(255, 214, 140, 0.9)');
    sun.addColorStop(1, 'rgba(255, 214, 140, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(x, y, w, h);
    // Clouds.
    ctx.fillStyle = 'rgba(30, 18, 52, 0.75)';
    for (var i = 0; i < 4; i++) {
      var cy = y + 14 + i * 26;
      var cx = x + ((i * 67 + 20) % (w + 40)) - 20;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 46, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Sea.
    var seaY = y + h * 0.72;
    var sea = ctx.createLinearGradient(0, seaY, 0, y + h);
    sea.addColorStop(0, '#7a4a52');
    sea.addColorStop(1, '#241a38');
    ctx.fillStyle = sea;
    ctx.fillRect(x, seaY, w, y + h - seaY);
    ctx.strokeStyle = 'rgba(255, 190, 130, 0.35)';
    ctx.lineWidth = 1.5;
    for (var wv = 0; wv < 3; wv++) {
      ctx.beginPath();
      var wy = seaY + 10 + wv * 12;
      for (var px = x; px <= x + w; px += 8) {
        var py = wy + Math.sin(px * 0.09 + t * 1.4 + wv * 2) * 2.5;
        if (px === x) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    // The Aurora, small and far, three lanterns lit.
    var shipX = x + w * 0.55, shipY = seaY + 6;
    ctx.fillStyle = '#120c22';
    ctx.beginPath();
    ctx.moveTo(shipX - 26, shipY + 8);
    ctx.lineTo(shipX + 26, shipY + 8);
    ctx.lineTo(shipX + 18, shipY + 16);
    ctx.lineTo(shipX - 18, shipY + 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(shipX - 4, shipY - 8, 3, 16);
    ctx.fillRect(shipX + 8, shipY - 5, 3, 13);
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath(); ctx.arc(shipX - 14, shipY + 2, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(shipX + 2, shipY - 2, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(shipX + 16, shipY + 2, 1.8, 0, Math.PI * 2); ctx.fill();
    // Rocks at the waterline.
    ctx.fillStyle = '#0e0a1c';
    ctx.beginPath();
    ctx.moveTo(x + w - 52, y + h);
    ctx.lineTo(x + w - 30, seaY + 14);
    ctx.lineTo(x + w - 8, y + h);
    ctx.closePath();
    ctx.fill();
    // Rain streaks inside the window.
    ctx.strokeStyle = 'rgba(200, 210, 235, 0.28)';
    ctx.lineWidth = 1;
    for (var r = 0; r < 14; r++) {
      var rx = x + ((r * 53 + Math.floor(t * 240)) % (w + 30)) - 15;
      var ry = y + ((r * 37 + Math.floor(t * 420)) % (h + 20)) - 10;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 13);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawWindow(ctx, x, y, w, h, t, lit) {
    drawSky(ctx, x + 8, y + 8, w - 16, h - 16, t, lit);
    // Arch frame + mullions.
    ctx.save();
    ctx.strokeStyle = '#241a12';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + 26);
    ctx.arc(x + w / 2, y + 26, w / 2, Math.PI, 0);
    ctx.lineTo(x + w, y + h);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 8);
    ctx.lineTo(x + w / 2, y + h);
    ctx.moveTo(x, y + h * 0.55);
    ctx.lineTo(x + w, y + h * 0.55);
    ctx.stroke();
    ctx.restore();
  }

  // --- the great Fresnel lens -------------------------------------------
  function drawLens(ctx, lit, t, beamAngle) {
    var cx = 990, baseY = 340;
    ctx.save();
    // Pedestal.
    ctx.fillStyle = '#3a2c1c';
    ctx.fillRect(cx - 62, baseY - 26, 124, 26);
    ctx.fillStyle = '#54401f';
    ctx.fillRect(cx - 70, baseY - 32, 140, 8);
    // Brass housing ring.
    ctx.strokeStyle = '#8a6a2a';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, 215, 96, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#c9a35c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, 215, 96, 0, Math.PI * 2);
    ctx.stroke();
    // Glass prisms: concentric facets, pale when dark, gold when lit.
    for (var ring = 0; ring < 4; ring++) {
      var r = 84 - ring * 18;
      ctx.beginPath();
      ctx.arc(cx, 215, r, 0, Math.PI * 2);
      ctx.fillStyle = lit ? 'rgba(255, 214, 130, 0.85)' : 'rgba(150, 170, 200, 0.28)';
      ctx.fill();
      ctx.strokeStyle = lit ? 'rgba(255, 236, 180, 0.9)' : 'rgba(190, 205, 230, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    // Prism spokes.
    ctx.strokeStyle = lit ? 'rgba(255, 236, 180, 0.7)' : 'rgba(190, 205, 230, 0.3)';
    ctx.lineWidth = 1.5;
    for (var a = 0; a < 12; a++) {
      var ang = (a / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * 14, 215 + Math.sin(ang) * 14);
      ctx.lineTo(cx + Math.cos(ang) * 84, 215 + Math.sin(ang) * 84);
      ctx.stroke();
    }
    // Central bulb.
    if (lit) {
      var glow = ctx.createRadialGradient(cx, 215, 4, cx, 215, 130);
      glow.addColorStop(0, 'rgba(255, 226, 150, 0.95)');
      glow.addColorStop(0.4, 'rgba(255, 190, 90, 0.45)');
      glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, 215, 130, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.arc(cx, 215, 16, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#2a2438';
      ctx.beginPath();
      ctx.arc(cx, 215, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#5c5470';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    // The beam, sweeping out of the right window once lit.
    if (lit) {
      ctx.save();
      ctx.globalAlpha = 0.62 + Math.sin(t * 2.2) * 0.08;
      ctx.translate(cx, 215);
      ctx.rotate(beamAngle);
      var beam = ctx.createLinearGradient(0, 0, 300, 0);
      beam.addColorStop(0, 'rgba(255, 230, 160, 0.75)');
      beam.addColorStop(1, 'rgba(255, 230, 160, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.lineTo(300, -52);
      ctx.lineTo(300, 52);
      ctx.lineTo(0, 7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // --- props -------------------------------------------------------------
  function drawLocker(ctx, stage) {
    ctx.save();
    ctx.fillStyle = '#5a3d24';
    ctx.fillRect(300, 190, 120, 150);
    ctx.strokeStyle = '#2e1f10';
    ctx.lineWidth = 3;
    ctx.strokeRect(300, 190, 120, 150);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(360, 190); ctx.lineTo(360, 340);
    ctx.moveTo(300, 265); ctx.lineTo(420, 265);
    ctx.stroke();
    // Brass hinges + handle, or an open dark mouth once unlocked.
    ctx.fillStyle = '#c9a35c';
    ctx.fillRect(408, 250, 8, 18);
    ctx.fillRect(306, 205, 10, 6);
    ctx.fillRect(306, 320, 10, 6);
    if (stage >= 2) {
      ctx.fillStyle = '#120c1e';
      ctx.fillRect(312, 202, 96, 56);
      ctx.fillStyle = '#8f86ad';
      ctx.font = 'italic 12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('empty', 360, 236);
    } else {
      ctx.fillStyle = '#ffd97a';
      ctx.beginPath();
      ctx.arc(412, 259, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawDrum(ctx) {
    ctx.save();
    ctx.fillStyle = '#5e2a22';
    ctx.beginPath();
    ctx.ellipse(485, 262, 37, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(448, 262, 74, 78);
    ctx.fillStyle = '#7c362b';
    ctx.fillRect(448, 262, 74, 6);
    ctx.strokeStyle = '#2e130e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(485, 340, 37, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(448, 290); ctx.lineTo(522, 290);
    ctx.moveTo(448, 315); ctx.lineTo(522, 315);
    ctx.stroke();
    ctx.fillStyle = '#c9a35c';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('OIL', 485, 306);
    ctx.restore();
  }

  function drawBellows(ctx, t) {
    ctx.save();
    // Workbench.
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(560, 300, 140, 10);
    ctx.fillRect(568, 310, 10, 30);
    ctx.fillRect(682, 310, 10, 30);
    // Bellows: two wooden boards, leather folds between.
    var squeeze = 1 + Math.sin(t * 1.2) * 0.04;
    ctx.translate(630, 292);
    ctx.scale(squeeze, 1);
    ctx.fillStyle = '#6b4a26';
    ctx.fillRect(-42, -26, 84, 8);
    ctx.fillRect(-42, 12, 84, 8);
    ctx.fillStyle = '#8a5a30';
    ctx.beginPath();
    ctx.moveTo(-42, -18); ctx.lineTo(-28, -6); ctx.lineTo(-42, 2);
    ctx.lineTo(-28, 12); ctx.lineTo(-42, 12); ctx.lineTo(-42, -18);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(42, -18); ctx.lineTo(28, -6); ctx.lineTo(42, 2);
    ctx.lineTo(28, 12); ctx.lineTo(42, 12); ctx.lineTo(42, -18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c9a35c';
    ctx.fillRect(42, -8, 26, 6);
    ctx.restore();
  }

  function drawCrank(ctx) {
    ctx.save();
    ctx.translate(760, 160);
    ctx.strokeStyle = '#8a6a2a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#c9a35c';
    ctx.lineWidth = 3;
    for (var i = 0; i < 6; i++) {
      var a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 30, Math.sin(a) * 30);
      ctx.stroke();
    }
    ctx.fillStyle = '#c9a35c';
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(24, -4, 16, 8);
    ctx.restore();
  }

  // --- the room itself ----------------------------------------------------
  function draw(ctx, t, stage, lit, beamAngle, hoverId) {
    // Back wall.
    var wall = ctx.createLinearGradient(0, WALL_TOP, 0, FLOOR_Y);
    wall.addColorStop(0, '#4a3a52');
    wall.addColorStop(1, '#2c2138');
    ctx.fillStyle = wall;
    ctx.fillRect(0, WALL_TOP, W, FLOOR_Y - WALL_TOP);
    // Stone courses.
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.lineWidth = 1;
    for (var sy = 70; sy < FLOOR_Y; sy += 34) {
      ctx.beginPath();
      ctx.moveTo(0, sy);
      ctx.lineTo(W, sy);
      ctx.stroke();
    }
    for (var sx = 40; sx < W; sx += 90) {
      ctx.beginPath();
      ctx.moveTo(sx, WALL_TOP);
      ctx.lineTo(sx, FLOOR_Y);
      ctx.stroke();
    }
    // Framed chart + ship's wheel on the wall.
    ctx.save();
    ctx.fillStyle = '#d8c49a';
    ctx.fillRect(806, 60, 66, 44);
    ctx.strokeStyle = '#241a12';
    ctx.lineWidth = 3;
    ctx.strokeRect(806, 60, 66, 44);
    ctx.strokeStyle = '#5a4a2a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(812, 96); ctx.lineTo(866, 66);
    ctx.moveTo(812, 66); ctx.lineTo(866, 96);
    ctx.stroke();
    ctx.restore();

    // Windows with the storm outside.
    drawWindow(ctx, 52, 66, 200, 240, t, lit);
    drawWindow(ctx, 1120, 66, 132, 240, t, lit);

    // Floor: warm planks with a worn rug.
    var floor = ctx.createLinearGradient(0, FLOOR_Y, 0, STRIP_Y);
    floor.addColorStop(0, '#6b4a26');
    floor.addColorStop(1, '#3a2812');
    ctx.fillStyle = floor;
    ctx.fillRect(0, FLOOR_Y, W, STRIP_Y - FLOOR_Y);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1;
    for (var fx = 0; fx < W; fx += 64) {
      ctx.beginPath();
      ctx.moveTo(fx, FLOOR_Y);
      ctx.lineTo(fx - 24, STRIP_Y);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, FLOOR_Y + 30);
    ctx.lineTo(W, FLOOR_Y + 30);
    ctx.stroke();
    // Rug under the lens.
    ctx.fillStyle = '#5e2a3a';
    ctx.beginPath();
    ctx.ellipse(990, 372, 150, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9a35c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(990, 372, 132, 11, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Props (behind the characters).
    drawLocker(ctx, stage);
    drawDrum(ctx);
    drawBellows(ctx, t);
    drawCrank(ctx);
    drawLens(ctx, lit, t, beamAngle);

    // Rope coil.
    ctx.save();
    ctx.strokeStyle = '#a8895a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(90, 372, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(90, 372, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Warm light pool from the lamp once lit; cool moonlight before.
    if (lit) {
      var pool = ctx.createRadialGradient(990, 372, 10, 990, 372, 260);
      pool.addColorStop(0, 'rgba(255, 210, 120, 0.20)');
      pool.addColorStop(1, 'rgba(255, 210, 120, 0)');
      ctx.fillStyle = pool;
      ctx.fillRect(700, FLOOR_Y, 580, STRIP_Y - FLOOR_Y);
    }

    // Hotspot shimmer: a small pulsing gold spark above each usable thing,
    // so the scene reads as a point and click game at a glance. Hovered
    // hotspot gets a bright outline instead.
    for (var i = 0; i < HOTSPOTS.length; i++) {
      var h = HOTSPOTS[i];
      var pulse = 0.55 + Math.sin(t * 2.4 + i * 1.3) * 0.3;
      if (hoverId === h.id) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 217, 122, 0.95)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 5]);
        ctx.strokeRect(h.x - 4, h.y - 4, h.w + 8, h.h + 8);
        ctx.restore();
      } else {
        ctx.save();
        ctx.globalAlpha = pulse;
        ctx.fillStyle = '#ffd97a';
        ctx.beginPath();
        ctx.arc(h.x + h.w / 2, h.y - 10, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Vignette.
    var vig = ctx.createRadialGradient(640, 220, 180, 640, 220, 720);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(8,4,18,0.55)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, WALL_TOP, W, STRIP_Y - WALL_TOP);
  }

  return {
    draw: draw,
    hotspotAt: hotspotAt,
    HOTSPOTS: HOTSPOTS,
    FLOOR_Y: FLOOR_Y,
    STRIP_Y: STRIP_Y
  };
})();

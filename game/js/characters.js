// characters.js — draws Wren (the player, red cloak, reads by silhouette)
// and old Maren (grey shawl, white bun, cane). Both are drawn in code, so
// the game ships no image files at all.

var Characters = (function () {
  // Wren, mid-stride. walkPhase drives the legs; facing is 1 or -1.
  function drawWren(ctx, x, y, facing, walkPhase, walking) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing, 1);
    var swing = walking ? Math.sin(walkPhase) * 7 : 0;
    var bob = walking ? Math.abs(Math.sin(walkPhase)) * -2 : 0;
    ctx.translate(0, bob);
    // Legs + boots.
    ctx.strokeStyle = '#2c1e12';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-2, -34);
    ctx.lineTo(-6 + swing, 0);
    ctx.moveTo(2, -34);
    ctx.lineTo(6 - swing, 0);
    ctx.stroke();
    // Red cloak: one clear silhouette.
    ctx.fillStyle = '#a33327';
    ctx.beginPath();
    ctx.moveTo(0, -78);
    ctx.lineTo(-16, -30);
    ctx.lineTo(-13, -26);
    ctx.lineTo(13, -26);
    ctx.lineTo(16, -30);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6e1f16';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Cloak clasp + satchel strap.
    ctx.fillStyle = '#c9a35c';
    ctx.beginPath();
    ctx.arc(0, -66, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5a3d24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, -70);
    ctx.lineTo(10, -46);
    ctx.stroke();
    ctx.fillStyle = '#7a5c1e';
    ctx.fillRect(4, -52, 12, 10);
    // Hood + face.
    ctx.fillStyle = '#a33327';
    ctx.beginPath();
    ctx.arc(0, -84, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f3d9b0';
    ctx.beginPath();
    ctx.arc(3, -84, 7.5, 0, Math.PI * 2);
    ctx.fill();
    // Hair tuft + eye.
    ctx.fillStyle = '#3a2412';
    ctx.beginPath();
    ctx.arc(2, -91, 6, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#241a08';
    ctx.beginPath();
    ctx.arc(6, -85, 1.4, 0, Math.PI * 2);
    ctx.fill();
    // Hand lantern, swaying as she walks.
    var sway = walking ? Math.sin(walkPhase * 0.5) * 3 : Math.sin(Date.now() / 900) * 1.5;
    ctx.strokeStyle = '#2c1e12';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(12, -58);
    ctx.lineTo(20 + sway, -44);
    ctx.stroke();
    ctx.fillStyle = '#c9a35c';
    ctx.fillRect(16 + sway, -46, 9, 12);
    ctx.fillStyle = 'rgba(255, 214, 130, 0.9)';
    ctx.fillRect(18 + sway, -43, 5, 6);
    ctx.restore();
  }

  // Maren, standing by the window with her cane, shawl over her shoulders.
  function drawMaren(ctx, x, y, t, lit) {
    ctx.save();
    ctx.translate(x, y);
    // Long grey-blue skirt.
    ctx.fillStyle = '#4a4a62';
    ctx.beginPath();
    ctx.moveTo(0, -92);
    ctx.lineTo(-20, 0);
    ctx.lineTo(20, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2c2c40';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Shawl, wrapped tight.
    ctx.fillStyle = '#6e6a7a';
    ctx.beginPath();
    ctx.moveTo(0, -96);
    ctx.lineTo(-17, -58);
    ctx.lineTo(-12, -50);
    ctx.lineTo(12, -50);
    ctx.lineTo(17, -58);
    ctx.closePath();
    ctx.fill();
    // Arms folded; one hand on the cane.
    ctx.strokeStyle = '#6e6a7a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-12, -82);
    ctx.lineTo(16, -60);
    ctx.stroke();
    // Cane.
    ctx.strokeStyle = '#7a5c1e';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(24, -64);
    ctx.lineTo(28, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(24, -66, 5, Math.PI, 0);
    ctx.stroke();
    // Head: white bun, lined face, kind eyes.
    ctx.fillStyle = '#e8d9c0';
    ctx.beginPath();
    ctx.arc(0, -104, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.arc(0, -113, 7, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-2, -114, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241a08';
    ctx.beginPath();
    ctx.arc(-3.5, -105, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(3.5, -105, 1.3, 0, Math.PI * 2);
    ctx.fill();
    // A small smile, and a shawl pin that catches the light.
    ctx.strokeStyle = '#8a6a4a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, -100, 3, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath();
    ctx.arc(0, -88, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  return {
    drawWren: drawWren,
    drawMaren: drawMaren
  };
})();

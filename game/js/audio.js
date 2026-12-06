// audio.js — every sound in Emberwick Light is synthesised with WebAudio.
// No audio files are shipped, nothing is fetched, and nothing plays until
// the player first clicks (the browser's autoplay rule).

var AudioBank = (function () {
  var ctx = null;
  var windNodes = null;
  var muted = false;

  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, when, slideTo) {
    if (muted) return;
    var c = ensure();
    if (!c) return;
    var t = c.currentTime + (when || 0);
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain || 0.12, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  // A soft filtered-noise loop for the storm wind outside the windows.
  function startWind() {
    var c = ensure();
    if (!c || windNodes) return;
    var len = c.sampleRate * 2;
    var buf = c.createBuffer(1, len, c.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    var src = c.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    var filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    var g = c.createGain();
    g.gain.value = 0.035;
    src.connect(filter);
    filter.connect(g);
    g.connect(c.destination);
    src.start();
    windNodes = { src: src, gain: g };
  }

  function click() { tone(660, 0.07, 'triangle', 0.08); }
  function pickup() { tone(523, 0.09, 'sine', 0.12); tone(784, 0.12, 'sine', 0.1, 0.07); }
  function locked() { tone(180, 0.12, 'square', 0.05); tone(140, 0.16, 'square', 0.05, 0.09); }
  function spark() {
    tone(2400, 0.05, 'sawtooth', 0.05);
    tone(1800, 0.06, 'sawtooth', 0.04, 0.04);
    tone(3000, 0.04, 'square', 0.03, 0.08);
  }
  function pour() {
    tone(300, 0.35, 'sine', 0.06, 0, 180);
    tone(420, 0.3, 'sine', 0.04, 0.1, 240);
  }
  function bellows() {
    tone(140, 0.28, 'sine', 0.09, 0, 90);
    tone(110, 0.28, 'sine', 0.08, 0.3, 80);
  }
  function lampLit() {
    var notes = [392, 494, 587, 784];
    for (var i = 0; i < notes.length; i++) tone(notes[i], 0.5, 'sine', 0.11, i * 0.13);
    tone(1046, 0.9, 'sine', 0.07, 0.55);
  }
  function talk() { tone(440, 0.06, 'triangle', 0.05); tone(520, 0.06, 'triangle', 0.04, 0.05); }

  return {
    unlock: ensure,
    startWind: startWind,
    click: click,
    pickup: pickup,
    locked: locked,
    spark: spark,
    pour: pour,
    bellows: bellows,
    lampLit: lampLit,
    talk: talk,
    setMuted: function (m) { muted = !!m; }
  };
})();

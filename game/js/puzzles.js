// puzzles.js — the five-step puzzle chain of Emberwick Light, and the
// single source of truth for game state. Every step is driven by the story
// (Maren's dialogue tells you what the lamp still needs), never by trying
// every item on every hotspot: a wrong use gets a plain-spoken answer.
//
// Stages: 0 = lamp dark, key not yet given
//         1 = key in hand, locker still shut
//         2 = oil in the lamp, wick soaked
//         3 = wick dry, ready to strike
//         4 = lamp lit, the Aurora saved (ending)

var Puzzles = (function () {
  var stage = 0;
  var stepsTaken = 0;
  var lampLitAt = 0;

  function reset() {
    stage = 0;
    stepsTaken = 0;
    lampLitAt = 0;
    Inventory.reset(['flint', 'spyglass']);
  }

  function getStage() { return stage; }
  function getSteps() { return stepsTaken; }
  function isLit() { return stage >= 4; }

  function stageName() {
    return ['Lamp dark', 'Key in hand', 'Oil in the lamp', 'Wick dry', 'Lamp lit'][stage];
  }

  // Talk to Maren. She gives the key the first time, then advises per stage.
  function talkToMaren() {
    var lines = Dialogue.marenLines(stage);
    if (stage === 0) {
      Inventory.add('key');
      stage = 1;
      stepsTaken++;
    }
    Dialogue.open('Maren', lines);
  }

  // The locker: needs the brass key, gives the oil can.
  function useLocker(item) {
    if (stage === 0) {
      Dialogue.open('Wren', ['Locked tight. Maren keeps the key on her belt — I should talk to her first.']);
      AudioBank.locked();
      return;
    }
    if (item === 'key') {
      if (stage === 1) {
        Inventory.remove('key');
        Inventory.add('oilcan');
        AudioBank.pickup();
        Dialogue.open('Wren', ['The spare oil can — full to the brim. The lamp drinks a whole can.']);
        return;
      }
      Dialogue.open('Wren', ['Already open. The oil can is out.']);
      return;
    }
    if (item) {
      Dialogue.open('Wren', ['That will not open a locker. The brass key will.']);
      return;
    }
    if (stage === 1) {
      Dialogue.open('Wren', ['The oil locker. Locked — the brass key should open it.']);
      return;
    }
    Dialogue.open('Wren', ['The locker stands open, empty now.']);
  }

  // The great lens: oil, then a dry wick, then flint.
  function useLens(item) {
    if (stage === 4) {
      Dialogue.open('Maren', ['There she burns, steady and bright. Keep her trimmed, keeper.']);
      return;
    }
    if (item === 'oilcan') {
      if (stage === 1) {
        Inventory.remove('oilcan');
        Inventory.add('oilcan-empty');
        stage = 2;
        stepsTaken++;
        AudioBank.pour();
        Dialogue.open('Wren', ['Glug, glug — the lamp drinks the whole can. But the wick is soaked through from the leak.']);
        return;
      }
      Dialogue.open('Wren', ['The lamp already has its oil.']);
      return;
    }
    if (item === 'flint') {
      if (stage === 3) {
        stage = 4;
        stepsTaken++;
        lampLitAt = Date.now();
        AudioBank.spark();
        AudioBank.lampLit();
        Dialogue.open('Maren', ['There she burns! Look — the Aurora is turning away from the rocks.']);
        return;
      }
      if (stage === 2) {
        AudioBank.spark();
        Dialogue.open('Wren', ['The flint sparks — but the soaked wick only hisses. It must be dried first.']);
        return;
      }
      AudioBank.spark();
      Dialogue.open('Wren', ['Sparks, nothing more. The lamp is dry as a bone — it needs oil first.']);
      return;
    }
    if (item === 'spyglass') {
      Dialogue.open('Wren', ['The lens is not the sea. The spyglass belongs at the window.']);
      return;
    }
    if (item) {
      Dialogue.open('Wren', ['That does nothing for the lamp.']);
      return;
    }
    if (stage === 0 || stage === 1) {
      Dialogue.open('Wren', ['The great lens, dark and cold. Without oil and a dry wick, she is only glass.']);
    } else if (stage === 2) {
      Dialogue.open('Wren', ['Oil in, but the wick hangs soaked. The bellows will dry her out.']);
    } else {
      Dialogue.open('Wren', ['The wick is dry. One strike of the flint and she will burn.']);
    }
  }

  // The bellows: dries the wick, but only once the lamp has oil.
  function useBellows(item) {
    if (stage === 4) {
      Dialogue.open('Wren', ['No need for the bellows now — the lamp burns bright.']);
      return;
    }
    if (item) {
      Dialogue.open('Wren', ['The bellows are for air, not for that.']);
      return;
    }
    if (stage === 2) {
      stage = 3;
      stepsTaken++;
      AudioBank.bellows();
      Dialogue.open('Wren', ['Huff, huff — I work the bellows until the wick is dry as tinder. Now the flint!']);
      return;
    }
    if (stage < 2) {
      Dialogue.open('Wren', ['The bellows. They would dry a soaked wick — once there is oil in the lamp.']);
      return;
    }
    Dialogue.open('Wren', ['The wick is already dry.']);
  }

  // The oil drum: empty, and a reminder of the story.
  function useDrum(item) {
    if (item) {
      Dialogue.open('Wren', ['The drum is empty. That will not help it.']);
      return;
    }
    Dialogue.open('Wren', ['The big oil drum — bone dry. The storm kept the supply boat away. Only the locker can holds any oil.']);
  }

  // The storm window: look at the sea, or spy the Aurora through the glass.
  function useWindow(item) {
    if (item === 'spyglass') {
      if (stage === 4) {
        Dialogue.open('Wren', ['Through the glass: the Aurora, sails full, turning for open water. Safe.']);
      } else {
        Dialogue.open('Wren', ['Through the glass: the Aurora, lanterns lit, steering straight for the rocks. She has maybe an hour.']);
      }
      return;
    }
    if (item) {
      Dialogue.open('Wren', ['That is no use at the window.']);
      return;
    }
    Dialogue.open('Wren', ['Rain lashes the glass. Somewhere out there, the Aurora is coming in blind.']);
  }

  // The brass crank: it turns the lens housing, a red herring with a joke.
  function useCrank(item) {
    if (item) {
      Dialogue.open('Wren', ['The crank turns the lens housing, not that.']);
      return;
    }
    Dialogue.open('Wren', ['The brass crank turns the lens to sweep the beam. It will matter once the lamp burns.']);
  }

  // Route one hotspot id + optional selected item to its handler.
  function useHotspot(id, item) {
    if (id === 'maren') talkToMaren();
    else if (id === 'locker') useLocker(item);
    else if (id === 'lens') useLens(item);
    else if (id === 'bellows') useBellows(item);
    else if (id === 'drum') useDrum(item);
    else if (id === 'window') useWindow(item);
    else if (id === 'crank') useCrank(item);
    Inventory.deselect();
  }

  // Screenshot staging: jump to a real, reachable game state. The presets
  // only set the same stage + inventory a playthrough produces.
  function applyScenePreset(name) {
    if (name === 'oiled') {
      stage = 2;
      stepsTaken = 2;
      Inventory.reset(['flint', 'spyglass', 'oilcan-empty']);
      Dialogue.open('Maren', Dialogue.marenLines(2));
    } else if (name === 'lit') {
      stage = 4;
      stepsTaken = 4;
      lampLitAt = Date.now();
      Inventory.reset(['flint', 'spyglass', 'oilcan-empty']);
      Dialogue.open('Maren', Dialogue.marenLines(4));
    } else if (name === 'ending') {
      // The lamp lit and the dialogue already closed: the ending card is up.
      stage = 4;
      stepsTaken = 4;
      lampLitAt = Date.now();
      Inventory.reset(['flint', 'spyglass', 'oilcan-empty']);
    } else {
      // 'start': the opening moment, Maren's greeting on screen.
      Dialogue.open('Maren', Dialogue.marenLines(0));
    }
  }

  return {
    reset: reset,
    getStage: getStage,
    getSteps: getSteps,
    isLit: isLit,
    stageName: stageName,
    useHotspot: useHotspot,
    applyScenePreset: applyScenePreset
  };
})();

(() => {
  "use strict";

  // Original 16-bar battle score at 96 BPM. Lead events store beat, MIDI note and length.
  const score = [
    [38, [53, 57, 64, 69], [[0, 74, .48], [.75, 69, .42], [1.5, 67, .38], [2.25, 76, .66], [3.25, 77, .45]]],
    [34, [53, 57, 62, 65], [[0, 74, .42], [.5, 72, .66], [1.75, 65, .6], [2.5, 69, 1]]],
    [45, [53, 57, 60, 67], [[0, 72, .45], [.75, 79, .37], [1.25, 77, .67], [2.5, 76, .58], [3.25, 69, .55]]],
    [43, [52, 55, 62, 67], [[.5, 74, .58], [1.5, 71, .58], [2.25, 72, 1.35]]],
    [43, [53, 58, 62, 69], [[0, 79, .6], [.75, 74, .52], [1.5, 70, .35], [2.25, 72, .71], [3.25, 77, .55]]],
    [41, [53, 57, 62, 64], [[0, 76, .38], [.5, 77, .65], [1.75, 69, .54], [2.5, 74, 1.1]]],
    [39, [55, 58, 62, 65], [[0, 82, .72], [1, 79, .7], [2, 74, .43], [2.75, 77, .32], [3.25, 75, .45]]],
    [45, [55, 58, 61, 64], [[.5, 76, .52], [1.25, 70, .62], [2.5, 69, .54], [3.25, 73, .46]]],
    [38, [53, 57, 64, 69], [[0, 74, .68], [1, 81, .65], [1.75, 79, .55], [2.5, 76, .37], [3, 77, .65]]],
    [34, [53, 57, 62, 69], [[0, 74, .42], [.5, 72, .76], [1.75, 77, .47], [2.5, 81, 1.06]]],
    [43, [53, 58, 62, 69], [[0, 79, .52], [.75, 77, .38], [1.25, 74, .45], [2, 70, .58], [3, 74, .62]]],
    [43, [52, 55, 62, 67], [[0, 76, .66], [1.25, 74, .62], [2.25, 72, 1.2]]],
    [45, [53, 57, 62, 64], [[0, 81, .62], [1, 79, .45], [1.75, 84, .53], [2.5, 81, .4], [3.25, 77, .49]]],
    [34, [53, 57, 62, 65], [[0, 74, .52], [.75, 77, .59], [1.5, 81, .62], [2.5, 82, 1.05]]],
    [39, [55, 58, 62, 65], [[0, 86, .64], [.75, 82, .6], [1.5, 79, .52], [2.5, 77, .45], [3.25, 75, .44]]],
    [45, [55, 58, 61, 64], [[0, 76, .75], [1.25, 73, .59], [2.25, 69, .68], [3.25, 73, .55]]]
  ];
  const beat = .625;
  const bar = beat * 4;
  const rate = 32000;
  const frequency = (note) => 440 * 2 ** ((note - 69) / 12);

  async function create() {
    const OfflineContext = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const preroll = bar * rate;
    const loopLength = preroll * score.length;
    const audio = new OfflineContext(2, preroll + loopLength, rate);
    const master = audio.createDynamicsCompressor();
    master.threshold.value = -17;
    master.ratio.value = 2.5;
    master.connect(audio.destination);

    function pan(position) {
      const bus = audio.createStereoPanner?.() || audio.createGain();
      if (bus.pan) bus.pan.value = position;
      bus.connect(master);
      return bus;
    }

    const left = pan(-.48);
    const right = pan(.48);
    const bells = pan(-.12);
    const echo = audio.createDelay(.6);
    const feedback = audio.createGain();
    echo.delayTime.value = beat * .75;
    feedback.gain.value = .24;
    bells.connect(echo);
    echo.connect(feedback);
    feedback.connect(echo);
    feedback.connect(right);

    function tone(bus, at, note, length, level, type, rise, release, cents = 0) {
      const source = audio.createOscillator();
      const envelope = audio.createGain();
      source.type = type;
      source.frequency.value = frequency(note);
      source.detune.value = cents;
      envelope.gain.setValueAtTime(.00001, at);
      envelope.gain.linearRampToValueAtTime(level, at + rise);
      envelope.gain.exponentialRampToValueAtTime(level * .64, at + length);
      envelope.gain.exponentialRampToValueAtTime(.00001, at + length + release);
      source.connect(envelope);
      envelope.connect(bus);
      source.start(at);
      source.stop(at + length + release);
    }

    function chime(bus, at, note, length, level) {
      tone(bus, at, note, length, level, "sine", .006, .38);
      tone(bus, at, note + 12, length * .75, level * .32, "triangle", .006, .19);
      tone(bus, at, note + 27, .035, level * .13, "sine", .002, .09);
    }

    const noise = audio.createBuffer(1, rate / 2, rate);
    let seed = 99371;
    const noiseData = noise.getChannelData(0);
    for (let i = 0; i < noiseData.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      noiseData[i] = seed / 2147483648 - 1;
    }

    function percussion(bus, at, length, level, pitch) {
      const source = audio.createBufferSource();
      const filter = audio.createBiquadFilter();
      const envelope = audio.createGain();
      source.buffer = noise;
      filter.type = "bandpass";
      filter.frequency.value = pitch;
      filter.Q.value = .78;
      envelope.gain.setValueAtTime(level, at);
      envelope.gain.exponentialRampToValueAtTime(.00001, at + length);
      source.connect(filter);
      filter.connect(envelope);
      envelope.connect(bus);
      source.start(at);
      source.stop(at + length);
    }

    function kick(at, level) {
      const source = audio.createOscillator();
      const envelope = audio.createGain();
      source.frequency.setValueAtTime(135, at);
      source.frequency.exponentialRampToValueAtTime(46, at + .095);
      envelope.gain.setValueAtTime(.00001, at);
      envelope.gain.linearRampToValueAtTime(level, at + .004);
      envelope.gain.exponentialRampToValueAtTime(.00001, at + .29);
      source.connect(envelope);
      envelope.connect(master);
      source.start(at);
      source.stop(at + .29);
    }

    function arrange(index, start) {
      const [root, chord, lead] = score[index];
      const at = (offset) => start + offset * beat;
      const chorus = index >= 8;
      chord.forEach((note, order) => {
        tone(left, start, note, bar - .13, .021, "triangle", .28, .62, -5);
        tone(right, start, note, bar - .1, .017, "sine", .37, .58, 6);
        if (chorus && order === 3) tone(right, start, note + 12, bar - .3, .009, "sine", .22, .55, 2);
      });
      const pattern = [0, 2, 1, 3, 1, 2];
      [0, .5, 1.25, 1.75, 2.5, 3.25].forEach((offset, i) => {
        chime(i % 2 ? left : right, at(offset), chord[pattern[i]] + 12, .15, i % 3 === 0 ? .028 : .021);
      });
      for (const [offset, note, length] of lead) {
        chime(bells, at(offset), note, length * beat, chorus ? .112 : .096);
        if (chorus && length >= .62) tone(left, at(offset), note - 12, length * beat, .026, "triangle", .04, .24);
      }
      for (const [offset, distance, length] of [[0, 0, .8], [1.5, 12, .3], [2, 0, .66], [3.25, 7, .35]]) {
        tone(master, at(offset), root + distance, length * beat, .102, "sine", .02, .23);
        tone(master, at(offset), root + distance + 12, length * beat, .033, "triangle", .016, .17);
      }
      for (const offset of (index % 4 === 3 ? [0, 1.5, 2.75, 3.5] : [0, 1.5, 2.5])) {
        kick(at(offset), offset === 0 ? .29 : .18);
      }
      for (const offset of [1, 3]) {
        percussion(left, at(offset), .19, .22, 1480);
        tone(master, at(offset), 48, .045, .065, "triangle", .003, .11);
      }
      for (let i = 0; i < 8; i++) {
        percussion(right, at(i / 2), i === 7 ? .14 : .062, i % 2 === 0 ? .1 : .063, 7700);
      }
      if (index % 4 === 3) {
        percussion(left, at(3.5), .095, .14, 1980);
        percussion(right, at(3.75), .105, .15, 2330);
      }
    }

    // Prepend the last bar so its release and echo also carry into the start of the loop.
    arrange(score.length - 1, 0);
    score.forEach((_, index) => arrange(index, (index + 1) * bar));
    const rendered = await audio.startRendering();
    const loop = audio.createBuffer(2, loopLength, rate);
    for (let channel = 0; channel < 2; channel++) {
      loop.copyToChannel(rendered.getChannelData(channel).subarray(preroll), channel);
    }
    return loop;
  }

  window.deadRushBgm = { create };
})();

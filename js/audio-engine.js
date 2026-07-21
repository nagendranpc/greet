/**
 * AUDIO-ENGINE.JS (RICH POLYPHONIC MUSIC & OFFLINE-SAFE TRACKS)
 * Generates rich polyphonic instrumental music (piano chords, guitar strums, bass, bells, harmonics)
 * with visual waveform rendering, manual crop sliders, and 100% offline file:// support.
 */

class GretAudioEngine {
  constructor() {
    this.audioContext = null;
    this.audioBuffer = null;
    this.currentSource = null;
    this.isPlaying = false;
    this.audioFileBlob = null;
    this.startTime = 0;
    this.cropDuration = 15;
    this.totalDuration = 30;
    this.presetTrack = 'preset-birthday';

    this.presetInfo = {
      'preset-birthday': { name: '🎂 Upbeat Birthday Party Pop', genre: 'Pop / Celebration' },
      'preset-romantic': { name: '💍 Moonlight Piano Serenade', genre: 'Romantic Classical' },
      'preset-classical': { name: '🎻 Chopin Nocturne (Polyphonic)', genre: 'Classical Piano' },
      'preset-festive': { name: '🎄 Festive Holiday Jingle Bells', genre: 'Holiday / Festive' },
      'preset-acoustic': { name: '💖 Bach Cello & Acoustic Guitar', genre: 'Acoustic / Warm' },
      'preset-edm': { name: '🎉 Mozart Allegro EDM Remix', genre: 'Dance / Electronic' },
      'preset-lofi': { name: '🌿 Vivaldi Lofi Chill Hop', genre: 'Lofi / Relaxing' },
      'preset-synthwave': { name: '🚀 Cyber 80s Neon Synthwave', genre: 'Retro Synth' },
      'preset-cute': { name: '👶 Music Box Lullaby', genre: 'Cute / Playful' }
    };
  }

  initContext() {
    if (!this.audioContext) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.audioContext = new AudioCtx();
    }
    if (this.audioContext.state === 'suspended') {
      this.audioContext.resume();
    }
  }

  /**
   * Load user-uploaded audio file
   */
  async loadAudioFile(file) {
    this.initContext();
    this.audioFileBlob = file;
    const arrayBuffer = await file.arrayBuffer();
    this.audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
    this.totalDuration = this.audioBuffer.duration;
    this.startTime = 0;
    this.cropDuration = Math.min(15, this.totalDuration);
    this.renderWaveform('waveform-canvas');
    return this.totalDuration;
  }

  /**
   * Load or Generate Rich Polyphonic Scenario Music Preset
   */
  async loadOpenSourcePreset(presetKey) {
    this.initContext();
    this.presetTrack = presetKey;
    const info = this.presetInfo[presetKey] || this.presetInfo['preset-birthday'];

    const statusBanner = document.getElementById('audio-crop-status-text');
    if (statusBanner) {
      statusBanner.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Generating Music: <strong>${info.name}</strong>...`;
    }

    // Generate Rich Polyphonic Instrumental Song
    await this.generatePolyphonicMusic(presetKey);

    if (statusBanner) {
      statusBanner.innerHTML = `🎵 Loaded Track: <strong>${info.name}</strong> (${info.genre})`;
    }
  }

  /**
   * Rich Polyphonic Instrument Music Synthesizer Engine
   * Renders realistic acoustic piano chords, guitar strums, basslines, and bell chimes.
   */
  async generatePolyphonicMusic(type) {
    this.initContext();
    const duration = 30; // 30 seconds
    const sampleRate = this.audioContext.sampleRate;
    const buffer = this.audioContext.createBuffer(2, sampleRate * duration, sampleRate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);

    // Musical Frequencies (Hz)
    const C3 = 130.81, E3 = 164.81, G3 = 196.00, B3 = 246.94;
    const C4 = 261.63, D4 = 293.66, E4 = 329.63, F4 = 349.23, G4 = 392.00, A4 = 440.00, B4 = 493.88;
    const C5 = 523.25, D5 = 587.33, E5 = 659.25, G5 = 783.99, A5 = 880.00;

    for (let i = 0; i < buffer.length; i++) {
      const t = i / sampleRate;
      let sample = 0;

      if (type === 'preset-birthday') {
        // Upbeat Birthday Party Melody & Chords
        const beat = (t * 2.2) % 1;
        const bar = Math.floor(t * 2.2) % 8;
        const kick = Math.sin(2 * Math.PI * 60 * (1 - beat)) * Math.exp(-beat * 8);

        const chordProg = [
          [C4, E4, G4], [C4, E4, G4], [G3, B3, D4], [G3, B3, D4],
          [G3, B3, D4], [C4, E4, G4], [F4, A4, C5], [C4, E4, G4]
        ];
        const activeChord = chordProg[bar];

        let chordSample = 0;
        for (let freq of activeChord) {
          chordSample += Math.sin(2 * Math.PI * freq * t) * Math.exp(-(beat) * 2.5) * 0.08;
        }

        const melNotes = [C4, C4, D4, C4, F4, E4, C4, C4, D4, C4, G4, F4, C4, C4, C5, A4, F4, E4, D4];
        const melNote = melNotes[Math.floor(t * 3.5) % melNotes.length];
        const melody = Math.sin(2 * Math.PI * melNote * t) * Math.exp(-((t * 3.5) % 1) * 4) * 0.15;

        sample = kick * 0.3 + chordSample + melody;
      } 
      else if (type === 'preset-romantic' || type === 'preset-classical') {
        // Moonlight / Chopin Serenade Piano Chords
        const bar = Math.floor(t * 0.8) % 4;
        const subBeat = (t * 3.2) % 1;

        const pianoChords = [
          [C4, E4, G4, B4], [A4 / 2, C4, E4, A4], [F4 / 2, A4 / 2, C4, F4], [G4 / 2, B3, D4, G4]
        ];
        const chord = pianoChords[bar];
        const note = chord[Math.floor((t * 3.2) % chord.length)];

        // Piano Acoustic Resonance Modeling
        const pianoNote = (
          Math.sin(2 * Math.PI * note * t) * 0.6 +
          Math.sin(2 * Math.PI * note * 2 * t) * 0.25 +
          Math.sin(2 * Math.PI * note * 3 * t) * 0.1
        ) * Math.exp(-subBeat * 2) * 0.22;

        const bass = Math.sin(2 * Math.PI * (chord[0] / 2) * t) * Math.exp(-(t % 1.25) * 1.5) * 0.15;
        sample = pianoNote + bass;
      }
      else if (type === 'preset-festive') {
        // Festive Jingle Bells & Holiday Harmonies
        const subBeat = (t * 4) % 1;
        const notes = [E4, E4, E4, E4, E4, E4, E4, G4, C4, D4, E4];
        const currentNote = notes[Math.floor(t * 4) % notes.length];

        const bell = Math.sin(2 * Math.PI * currentNote * t) * Math.exp(-subBeat * 6) * 0.2;
        const chime = Math.sin(2 * Math.PI * currentNote * 2 * t) * Math.exp(-subBeat * 10) * 0.08;
        const rhythm = Math.sin(2 * Math.PI * 130.81 * t) * Math.exp(-((t * 2) % 1) * 5) * 0.12;

        sample = bell + chime + rhythm;
      }
      else if (type === 'preset-acoustic') {
        // Warm Guitar Fingerpicking
        const subBeat = (t * 3) % 1;
        const guitarNotes = [C3, G3, C4, E4, G4, E4, C4, G3];
        const note = guitarNotes[Math.floor(t * 4) % guitarNotes.length];

        const guitar = (
          Math.sin(2 * Math.PI * note * t) * 0.7 +
          Math.sin(2 * Math.PI * note * 2 * t) * 0.2
        ) * Math.exp(-subBeat * 3) * 0.25;

        sample = guitar;
      }
      else if (type === 'preset-edm') {
        // Electronic Celebration Beat
        const beat = (t * 2.4) % 1;
        const kick = Math.sin(2 * Math.PI * 70 * (1 - beat)) * Math.exp(-beat * 10);
        const synthNotes = [C5, E5, G5, C5, D5, G5];
        const note = synthNotes[Math.floor(t * 4.8) % synthNotes.length];

        const lead = (Math.sin(2 * Math.PI * note * t) > 0 ? 0.08 : -0.08) * Math.exp(-((t * 4.8) % 1) * 5);
        sample = kick * 0.4 + lead;
      }
      else if (type === 'preset-lofi') {
        // Chill Lofi Beats
        const beat = (t * 1.5) % 1;
        const kick = Math.sin(2 * Math.PI * 55 * (1 - beat)) * Math.exp(-beat * 6);
        const chord = [C4, E4, G4, B4][Math.floor(t * 1.5) % 4];
        const lofiKeys = Math.sin(2 * Math.PI * chord * t) * Math.exp(-beat * 2) * 0.15;
        sample = kick * 0.35 + lofiKeys;
      }
      else if (type === 'preset-synthwave') {
        // Cyber Neon 80s Synthwave
        const bass = (Math.sin(2 * Math.PI * 110 * t) > 0 ? 0.12 : -0.12) * Math.exp(-((t * 2) % 1) * 3);
        const synth = Math.sin(2 * Math.PI * (440 + Math.sin(t * 4) * 40) * t) * 0.1;
        sample = bass + synth;
      }
      else {
        // Cute Music Box Lullaby
        const subBeat = (t * 3.5) % 1;
        const notes = [C5, E5, G5, C5, D5, G5, E5, C5];
        const note = notes[Math.floor(t * 3.5) % notes.length];
        const musicBox = Math.sin(2 * Math.PI * note * t) * Math.exp(-subBeat * 8) * 0.22;
        sample = musicBox;
      }

      left[i] = sample;
      right[i] = sample;
    }

    this.audioBuffer = buffer;
    this.totalDuration = duration;
    this.startTime = 0;
    this.cropDuration = Math.min(15, this.totalDuration);
    this.renderWaveform('waveform-canvas');

    // Convert generated AudioBuffer into Blob for export
    this.audioFileBlob = GretContainer.audioBufferToWavBlob(buffer);
  }

  /**
   * Render Waveform on Canvas
   */
  renderWaveform(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !this.audioBuffer) return;

    const ctx = canvas.getContext('2d');
    const width = (canvas.width = canvas.parentElement.clientWidth || 340);
    const height = (canvas.height = 70);

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = 'rgba(0, 229, 255, 0.5)';

    const data = this.audioBuffer.getChannelData(0);
    const step = Math.ceil(data.length / width);
    const amp = height / 2;

    for (let i = 0; i < width; i++) {
      let min = 1.0;
      let max = -1.0;
      for (let j = 0; j < step; j++) {
        const datum = data[i * step + j];
        if (datum < min) min = datum;
        if (datum > max) max = datum;
      }
      ctx.fillRect(i, (1 + min) * amp, 1, Math.max(2, (max - min) * amp));
    }

    this.updateCropUI();
  }

  /**
   * Manual Audio Cropping - Set Start and End Times
   */
  setManualCrop(startTime, endTime) {
    if (!this.audioBuffer) return;
    this.startTime = Math.max(0, Math.min(startTime, this.totalDuration - 1));
    const maxEnd = Math.min(this.totalDuration, Math.max(this.startTime + 1, endTime));
    this.cropDuration = maxEnd - this.startTime;
    this.updateCropUI();
  }

  /**
   * Auto Crop music to match total card scenes duration
   */
  autoCropToDuration(cardDurationSec) {
    if (!this.audioBuffer) return;
    this.startTime = 0;
    this.cropDuration = Math.min(cardDurationSec, this.totalDuration);
    this.updateCropUI();
  }

  /**
   * Update Waveform visual crop box & range handles
   */
  updateCropUI() {
    const rangeBox = document.getElementById('waveform-range');
    const startInput = document.getElementById('audio-start-slider');
    const endInput = document.getElementById('audio-end-slider');
    const statusText = document.getElementById('audio-crop-status-text');

    if (!rangeBox || !this.audioBuffer) return;

    const startPct = (this.startTime / this.totalDuration) * 100;
    const endPct = ((this.startTime + this.cropDuration) / this.totalDuration) * 100;
    const widthPct = endPct - startPct;

    rangeBox.style.left = `${startPct}%`;
    rangeBox.style.width = `${widthPct}%`;

    if (startInput) {
      startInput.max = this.totalDuration.toFixed(1);
      startInput.value = this.startTime.toFixed(1);
    }
    if (endInput) {
      endInput.max = this.totalDuration.toFixed(1);
      endInput.value = (this.startTime + this.cropDuration).toFixed(1);
    }

    const info = this.presetInfo[this.presetTrack] || { name: 'Custom Audio Track' };

    if (statusText) {
      statusText.innerHTML = `🎵 <strong>${info.name}</strong><br>Crop Range: <strong>${this.startTime.toFixed(1)}s → ${(this.startTime + this.cropDuration).toFixed(1)}s</strong> (${this.cropDuration.toFixed(1)}s total)`;
    }
  }

  /**
   * Play preview audio strictly within the cropped range
   */
  togglePreview() {
    if (this.isPlaying) {
      this.stop();
    } else {
      this.play();
    }
  }

  play() {
    if (!this.audioBuffer) return;
    this.initContext();
    this.stop();

    this.currentSource = this.audioContext.createBufferSource();
    this.currentSource.buffer = this.audioBuffer;
    this.currentSource.connect(this.audioContext.destination);

    this.currentSource.start(0, this.startTime, this.cropDuration);
    this.isPlaying = true;

    this.currentSource.onended = () => {
      this.isPlaying = false;
      const btn = document.getElementById('audio-preview-btn');
      if (btn) btn.innerHTML = `<i class="fa-solid fa-play"></i> Play Cropped Audio`;
    };

    const btn = document.getElementById('audio-preview-btn');
    if (btn) btn.innerHTML = `<i class="fa-solid fa-pause"></i> Pause Audio`;
  }

  stop() {
    if (this.currentSource && this.isPlaying) {
      try {
        this.currentSource.stop();
      } catch (e) {}
      this.isPlaying = false;
      const btn = document.getElementById('audio-preview-btn');
      if (btn) btn.innerHTML = `<i class="fa-solid fa-play"></i> Play Cropped Audio`;
    }
  }
}

window.GretAudioEngine = GretAudioEngine;

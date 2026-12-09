/**
 * audio.js - Generator Efek Suara Prosedural (Web Audio API) & Narasi Suara (Web Speech API)
 * Bebas ketergantungan file MP3 eksternal, bebas error CORS, 100% self-contained.
 */

class DentalAudioController {
  constructor() {
    this.audioCtx = null;
    this.sfxEnabled = true;
    this.voiceEnabled = true;
    this.lastBrushTime = 0;
    this.synth = window.speechSynthesis || null;
    this.currentUtterance = null;
    this.indonesianVoice = null;

    // Inisialisasi daftar suara saat browser siap
    if (this.synth) {
      this.initVoices();
      if (typeof this.synth.onvoiceschanged !== 'undefined') {
        this.synth.onvoiceschanged = () => this.initVoices();
      }
    }
  }

  // Bangunkan AudioContext saat interaksi pengguna pertama
  initContext() {
    if (!this.audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.audioCtx = new AudioContext();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  initVoices() {
    if (!this.synth) return;
    const voices = this.synth.getVoices();
    // Prioritaskan suara bahasa Indonesia (id-ID)
    // Kode bahasa Indonesia: 'id-ID', atau 'in-ID' / 'in_ID' (kode lama di sebagian Android)
    this.indonesianVoice = voices.find(v => /^(id|in)([-_]|$)/i.test(v.lang)) || null;
  }

  // --- EFEK SUARA PROSEDURAL (Web Audio API) ---

  // 1. Suara Hover Tombol / Hotspot
  playHover() {
    if (!this.sfxEnabled) return;
    this.initContext();
    if (!this.audioCtx) return;

    try {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, this.audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, this.audioCtx.currentTime + 0.05);

      gain.gain.setValueAtTime(0.04, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.05);
    } catch (e) {
      console.warn("Audio error:", e);
    }
  }

  // 2. Suara Klik UI
  playClick() {
    if (!this.sfxEnabled) return;
    this.initContext();
    if (!this.audioCtx) return;

    try {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, this.audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(220, this.audioCtx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.08, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start();
      osc.stop(this.audioCtx.currentTime + 0.08);
    } catch (e) {
      console.warn("Audio error:", e);
    }
  }

  // 3. Suara Transisi / Rotasi Kamera (Whoosh)
  playWhoosh() {
    if (!this.sfxEnabled) return;
    this.initContext();
    if (!this.audioCtx) return;

    try {
      const bufferSize = this.audioCtx.sampleRate * 0.25;
      const buffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = this.audioCtx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(300, this.audioCtx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(1200, this.audioCtx.currentTime + 0.12);
      filter.frequency.exponentialRampToValueAtTime(200, this.audioCtx.currentTime + 0.25);
      filter.Q.value = 3.0;

      const gain = this.audioCtx.createGain();
      gain.gain.setValueAtTime(0.05, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + 0.25);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.audioCtx.destination);

      noise.start();
    } catch (e) {
      console.warn("Audio error:", e);
    }
  }

  // 4. Suara Gesekan Sikat Gigi (Brushing Friction)
  playBrush() {
    if (!this.sfxEnabled) return;
    const now = performance.now();
    // Throttle agar tidak menumpuk saat mouse digerakkan sangat cepat
    if (now - this.lastBrushTime < 90) return;
    this.lastBrushTime = now;

    this.initContext();
    if (!this.audioCtx) return;

    try {
      const bufferSize = Math.floor(this.audioCtx.sampleRate * 0.08);
      const buffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.7;
      }

      const noise = this.audioCtx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1800 + (Math.random() * 600 - 300);
      filter.Q.value = 2.5;

      const gain = this.audioCtx.createGain();
      gain.gain.setValueAtTime(0.12, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.08);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.audioCtx.destination);

      noise.start();
    } catch (e) {
      console.warn("Audio error:", e);
    }
  }

  // 5. Suara Plak Bersih / Sparkle (Chime Nada Tinggi)
  playSparkle() {
    if (!this.sfxEnabled) return;
    this.initContext();
    if (!this.audioCtx) return;

    try {
      const notes = [1046.5, 1318.51, 1567.98, 2093.0]; // C6, E6, G6, C7
      notes.forEach((freq, idx) => {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();

        osc.type = 'sine';
        osc.frequency.value = freq;

        const startTime = this.audioCtx.currentTime + idx * 0.05;
        gain.gain.setValueAtTime(0.07, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.3);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.start(startTime);
        osc.stop(startTime + 0.3);
      });
    } catch (e) {
      console.warn("Audio error:", e);
    }
  }

  // 6. Suara Keberhasilan (Victory Jingle)
  playVictory() {
    if (!this.sfxEnabled) return;
    this.initContext();
    if (!this.audioCtx) return;

    try {
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();

        osc.type = 'triangle';
        osc.frequency.value = freq;

        const startTime = this.audioCtx.currentTime + idx * 0.12;
        gain.gain.setValueAtTime(0.12, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.6);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.start(startTime);
        osc.stop(startTime + 0.6);
      });
    } catch (e) {
      console.warn("Audio error:", e);
    }
  }

  // 7. Beep Pengingat Kuadran Waktu Sikat Gigi
  playQuadrantBeep() {
    if (!this.sfxEnabled) return;
    this.initContext();
    if (!this.audioCtx) return;

    try {
      const freqs = [880, 1174.66]; // A5, D6
      freqs.forEach((freq, i) => {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();

        osc.type = 'sine';
        osc.frequency.value = freq;

        const t = this.audioCtx.currentTime + i * 0.14;
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.start(t);
        osc.stop(t + 0.2);
      });
    } catch (e) {
      console.warn("Audio error:", e);
    }
  }

  // 8. Suara Jawaban Salah / Peringatan Lembut (Soft Error Buzzer)
  playError() {
    if (!this.sfxEnabled) return;
    this.initContext();
    if (!this.audioCtx) return;

    try {
      const freqs = [240, 185];
      freqs.forEach((freq, i) => {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.value = freq;

        const t = this.audioCtx.currentTime + i * 0.12;
        gain.gain.setValueAtTime(0.055, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.start(t);
        osc.stop(t + 0.18);
      });
    } catch (e) {
      console.warn("Audio error:", e);
    }
  }

  // --- FITUR TEKS KE SUARA (Web Speech API Narration) ---

  speak(text, onStartCallback = null, onEndCallback = null) {
    if (!this.voiceEnabled || !this.synth) return;

    this.stopSpeech();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'id-ID';
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    if (this.indonesianVoice) {
      utterance.voice = this.indonesianVoice;
    }

    if (onStartCallback) utterance.onstart = onStartCallback;
    // Hanya jalankan callback jika utterance ini masih yang aktif. synth.cancel() memicu
    // event end/error utterance lama secara asinkron; tanpa pengecekan ini, callback lama
    // akan mereset tombol UI padahal narasi baru sedang berjalan.
    const finish = () => {
      if (this.currentUtterance !== utterance) return;
      this.currentUtterance = null;
      if (onEndCallback) onEndCallback();
    };
    utterance.onend = finish;
    utterance.onerror = finish;

    this.currentUtterance = utterance;
    this.synth.speak(utterance);
  }

  stopSpeech() {
    if (this.synth) {
      this.synth.cancel();
      this.currentUtterance = null;
    }
  }

  canSpeak() {
    return this.voiceEnabled && !!this.synth;
  }

  isSpeaking() {
    return this.synth ? this.synth.speaking : false;
  }

  // --- TOGGLE STATE ---

  toggleSfx() {
    this.sfxEnabled = !this.sfxEnabled;
    return this.sfxEnabled;
  }

  toggleVoice() {
    this.voiceEnabled = !this.voiceEnabled;
    if (!this.voiceEnabled) {
      this.stopSpeech();
    }
    return this.voiceEnabled;
  }
}

// Global Audio Instance
window.dentalAudio = new DentalAudioController();


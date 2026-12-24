/* ==========================================================================
   TRÌNH PHÁT ÂM THANH & KHÔNG KHÍ KTX HÀ NỘI — PHÒNG 404
   Phát MP3 từ config.js nếu có url; nếu để trống tự tạo nền âm thanh thực tế
   (gió mùa, mưa phùn nhẹ, giọt nước Khu A) bằng Web Audio API — không jumpscare.
   ========================================================================== */

(function () {
  class DormAudioEngine {
    constructor(channels) {
      this.channels = channels || [];
      this.currentIndex = 0;
      this.isPlaying = false;
      this.volume = 0.45;

      this.htmlAudio = new Audio();
      this.htmlAudio.loop = true;
      this.htmlAudio.preload = "none";
      this.htmlAudio.crossOrigin = "anonymous";

      this.ctx = null;
      this.masterGain = null;
      this.synthNodes = [];
      this.timers = [];
      this.els = {};
    }

    initUI(els) {
      this.els = els || {};
      this.renderChannels();
      this.bindEvents();
      this.updatePlayButton();
      this.updateStatusText();
    }

    renderChannels() {
      if (!this.els.channelsWrap) return;
      this.els.channelsWrap.innerHTML = "";

      this.channels.forEach((ch, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "channel-btn" + (idx === this.currentIndex ? " is-active" : "");
        btn.innerHTML = `<small>${ch.freq}</small><span>${ch.title}</span>`;
        btn.addEventListener("click", () => {
          this.selectChannel(idx);
        });
        this.els.channelsWrap.appendChild(btn);
      });
    }

    bindEvents() {
      if (this.els.playBtn) {
        this.els.playBtn.addEventListener("click", () => {
          if (this.isPlaying) {
            this.stop();
          } else {
            this.play();
          }
        });
      }

      if (this.els.volInput) {
        this.els.volInput.addEventListener("input", (e) => {
          this.setVolume(parseFloat(e.target.value));
        });
      }
    }

    selectChannel(idx) {
      if (idx < 0 || idx >= this.channels.length) return;
      this.currentIndex = idx;
      this.renderChannels();

      if (this.isPlaying) {
        this.stop(true);
        this.play();
      } else {
        this.updateStatusText();
      }
    }

    setVolume(val) {
      this.volume = Math.max(0, Math.min(1, Number.isFinite(val) ? val : 0.45));
      this.htmlAudio.volume = this.volume;

      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(
          this.volume * 0.42,
          this.ctx.currentTime,
          0.08
        );
      }
    }

    async play() {
      const ch = this.channels[this.currentIndex];
      if (!ch) return;

      this.isPlaying = true;
      this.updatePlayButton();
      this.updateStatusText();

      if (ch.url && ch.url.trim() !== "") {
        this.stopSynth();
        this.htmlAudio.src = ch.url.trim();
        this.htmlAudio.volume = this.volume;
        try {
          await this.htmlAudio.play();
        } catch (err) {
          this.startSynth(ch.id);
        }
      } else {
        this.htmlAudio.pause();
        this.startSynth(ch.id);
      }
    }

    stop(silentUI) {
      this.isPlaying = false;
      this.htmlAudio.pause();
      this.stopSynth();

      if (!silentUI) {
        this.updatePlayButton();
        this.updateStatusText();
      }
    }

    startSynth(channelId) {
      this.stopSynth();
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }

      const master = this.ctx.createGain();
      master.gain.value = 0.0001;
      master.connect(this.ctx.destination);
      master.gain.setTargetAtTime(this.volume * 0.42, this.ctx.currentTime, 0.5);
      this.masterGain = master;

      // Buffer nhiễu nâu mềm mô phỏng gió mùa ngoài cửa sổ tầng 4
      const bufferSize = this.ctx.sampleRate * 3;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0.0;

      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 1.8;
      }

      const windSrc = this.ctx.createBufferSource();
      windSrc.buffer = noiseBuffer;
      windSrc.loop = true;

      const windFilter = this.ctx.createBiquadFilter();
      windFilter.type = "lowpass";
      windFilter.frequency.value = channelId === "corridor_a" ? 190 : 320;

      const windGain = this.ctx.createGain();
      windGain.gain.value = channelId === "noel_404" ? 0.13 : 0.24;

      const lfo = this.ctx.createOscillator();
      lfo.frequency.value = 0.1;
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.value = 90;
      lfo.connect(lfoGain);
      lfoGain.connect(windFilter.frequency);

      windSrc.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(master);
      windSrc.start();
      lfo.start();
      this.synthNodes.push(windSrc, lfo);

      // Tiếng mưa phùn rất nhẹ trên kính cho kênh 1
      if (channelId === "wind_dorm") {
        const rainBuf = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate);
        const rData = rainBuf.getChannelData(0);
        for (let i = 0; i < rData.length; i++) {
          rData[i] = (Math.random() * 2 - 1) * 0.25;
        }
        const rainSrc = this.ctx.createBufferSource();
        rainSrc.buffer = rainBuf;
        rainSrc.loop = true;

        const rainBand = this.ctx.createBiquadFilter();
        rainBand.type = "bandpass";
        rainBand.frequency.value = 1800;
        rainBand.Q.value = 1.4;

        const rainGain = this.ctx.createGain();
        rainGain.gain.value = 0.045;

        rainSrc.connect(rainBand);
        rainBand.connect(rainGain);
        rainGain.connect(master);
        rainSrc.start();
        this.synthNodes.push(rainSrc);
      }

      // Tiếng nền trầm rất khẽ của đèn huỳnh quang / cabin thang máy
      const hum = this.ctx.createOscillator();
      hum.type = "sine";
      hum.frequency.value = channelId === "corridor_a" ? 54 : 62;
      const humGain = this.ctx.createGain();
      humGain.gain.value = 0.045;
      hum.connect(humGain);
      humGain.connect(master);
      hum.start();
      this.synthNodes.push(hum);

      // Hòa âm đêm Noel tĩnh nhẹ cho kênh 2
      if (channelId === "noel_404") {
        const notes = [261.63, 311.13, 392.0, 466.16];
        const triggerNote = () => {
          if (!this.isPlaying || !this.ctx || !this.masterGain) return;
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const noteGain = this.ctx.createGain();
          osc.type = "sine";
          osc.frequency.value = notes[Math.floor(Math.random() * notes.length)];
          noteGain.gain.setValueAtTime(0.0001, now);
          noteGain.gain.exponentialRampToValueAtTime(0.048, now + 0.35);
          noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
          osc.connect(noteGain);
          noteGain.connect(this.masterGain);
          osc.start(now);
          osc.stop(now + 2.9);
        };
        triggerNote();
        this.timers.push(setInterval(triggerNote, 3600));
      }

      // Giọt nước rơi chậm ở bồn rửa Khu A cho kênh 3 (không giật mình)
      if (channelId === "corridor_a") {
        const triggerDrip = () => {
          if (!this.isPlaying || !this.ctx || !this.masterGain) return;
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(780, now);
          osc.frequency.exponentialRampToValueAtTime(1240, now + 0.065);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.038, now + 0.012);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
          osc.connect(g);
          g.connect(this.masterGain);
          osc.start(now);
          osc.stop(now + 0.16);
        };
        this.timers.push(setInterval(triggerDrip, 4600));
      }
    }

    stopSynth() {
      this.timers.forEach((id) => clearInterval(id));
      this.timers = [];
      this.synthNodes.forEach((node) => {
        try {
          node.stop();
        } catch (_) {}
      });
      this.synthNodes = [];
    }

    updatePlayButton() {
      if (!this.els.playBtn) return;
      this.els.playBtn.textContent = this.isPlaying ? "⏸ Tạm dừng" : "▶ Phát";
    }

    updateStatusText() {
      if (!this.els.statusLabel) return;
      const ch = this.channels[this.currentIndex];
      if (!ch) return;
      this.els.statusLabel.textContent = this.isPlaying
        ? `Đang phát · ${ch.title} — ${ch.subtitle}`
        : `Đã chọn ${ch.title} · Nhấn Phát để bật âm thanh`;
    }
  }

  window.DormAudioEngine = DormAudioEngine;
})();
// Web Audio API Ambient & SFX Generator (100% Standalone & Reliable - No External Assets Needed)
class SoundEngine {
    constructor() {
        this.ctx = null;
        this.ambientNode = null;
        this.ambientType = null;
        this.isPlaying = false;
        this.gainNode = null;
    }

    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
            this.gainNode = this.ctx.createGain();
            this.gainNode.gain.value = 0.35;
            this.gainNode.connect(this.ctx.destination);
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    playClick() {
        try {
            this.init();
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(800, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(200, this.ctx.currentTime + 0.04);
            gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + 0.04);
        } catch(e) {
            console.log(e);
        }
    }

    playSuccess() {
        try {
            this.init();
            const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
            notes.forEach((freq, idx) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.value = freq;
                const startTime = this.ctx.currentTime + idx * 0.07;
                gain.gain.setValueAtTime(0.15, startTime);
                gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.3);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(startTime);
                osc.stop(startTime + 0.3);
            });
        } catch(e) {
            console.log(e);
        }
    }

    startAmbient(type = 'rain') {
        this.init();
        this.stopAmbient();
        this.ambientType = type;
        this.isPlaying = true;

        if (type === 'rain') {
            this.startRain();
        } else if (type === 'binaural') {
            this.startBinaural();
        } else if (type === 'fire') {
            this.startFire();
        }
    }

    stopAmbient() {
        if (this.ambientNodes) {
            this.ambientNodes.forEach(node => {
                try {
                    if (node.stop) node.stop();
                    node.disconnect();
                } catch(e) {}
            });
        }
        this.ambientNodes = [];
        this.isPlaying = false;
        this.ambientType = null;
    }

    startRain() {
        const bufferSize = 2 * this.ctx.sampleRate;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            output[i] = (lastOut + (0.02 * white)) / 1.02; // Brown noise
            lastOut = output[i];
            output[i] *= 3.5;
        }

        const whiteNoise = this.ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 900;

        whiteNoise.connect(filter);
        filter.connect(this.gainNode);
        whiteNoise.start();

        this.ambientNodes = [whiteNoise, filter];
    }

    startBinaural() {
        // Deep meditative 140Hz and 148Hz (8Hz Alpha Wave difference for deep focus)
        const oscL = this.ctx.createOscillator();
        const oscR = this.ctx.createOscillator();
        oscL.type = 'sine';
        oscR.type = 'sine';
        oscL.frequency.value = 136.1; // OM frequency
        oscR.frequency.value = 144.1; // 8Hz beat

        const merger = this.ctx.createChannelMerger(2);
        oscL.connect(merger, 0, 0);
        oscR.connect(merger, 0, 1);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 250;

        merger.connect(filter);
        filter.connect(this.gainNode);

        oscL.start();
        oscR.start();
        this.ambientNodes = [oscL, oscR, merger, filter];
    }

    startFire() {
        const bufferSize = this.ctx.sampleRate * 2;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = (Math.random() * 2 - 1) * (Math.random() > 0.98 ? 3.0 : 0.4);
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = noiseBuffer;
        noise.loop = true;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1200;
        filter.Q.value = 1.8;

        noise.connect(filter);
        filter.connect(this.gainNode);
        noise.start();

        this.ambientNodes = [noise, filter];
    }

    setVolume(val) {
        if (this.gainNode) {
            this.gainNode.gain.value = Math.max(0, Math.min(1, val));
        }
    }

    speak(text) {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'ar-SA';
            utterance.rate = 0.9;
            utterance.pitch = 0.95;
            window.speechSynthesis.speak(utterance);
        }
    }
}

window.soundEngine = new SoundEngine();

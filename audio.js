/* ============================================
   AUDIO ENGINE
   Web Audio API wrapper + beat detection
   ============================================ */

const AudioEngine = (() => {
    let audioCtx = null;
    let analyser = null;
    let sourceNode = null;
    let gainNode = null;
    let audioElement = null;
    let frequencyData = null;
    let isPlaying = false;
    let isInitialized = false;
    let simulatedMode = false;
    let simBeatPhase = 0;

    // Rolling average for beat detection
    let bassHistory = [];
    const BASS_HISTORY_SIZE = 30;
    const BEAT_THRESHOLD = 1.4;
    let lastBeatTime = 0;
    const BEAT_COOLDOWN = 200; // ms between beats

    // Exposed reactive data
    const data = {
        bass: 0,          // 0-255
        mid: 0,           // 0-255
        high: 0,          // 0-255
        bassNorm: 0,      // 0-1
        midNorm: 0,       // 0-1
        highNorm: 0,      // 0-1
        isBeat: false,    // true on bass spike
        volume: 0,        // 0-1 overall
        bassScale: 1,     // 1-1.3 for CSS
        hueShift: 0,      // 0-360 for CSS
        currentTime: 0,
        duration: 0
    };

    function init(audioEl) {
        if (isInitialized) return;
        audioElement = audioEl;

        try {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            analyser = audioCtx.createAnalyser();
            analyser.fftSize = 512;
            analyser.smoothingTimeConstant = 0.8;

            gainNode = audioCtx.createGain();
            gainNode.gain.value = 1.0;

            sourceNode = audioCtx.createMediaElementSource(audioElement);
            sourceNode.connect(analyser);
            analyser.connect(gainNode);
            gainNode.connect(audioCtx.destination);

            frequencyData = new Uint8Array(analyser.frequencyBinCount);
            isInitialized = true;
        } catch (err) {
            console.warn('AudioEngine init failed, will use simulated mode:', err);
            isInitialized = false;
        }
    }

    function play() {
        if (!isInitialized) {
            // Fallback: enable simulated beat mode
            simulatedMode = true;
            isPlaying = true;
            console.info('No audio source — running in simulated beat mode.');
            return;
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        audioElement.play().then(() => {
            isPlaying = true;
            simulatedMode = false;
        }).catch(err => {
            console.warn('Audio play failed, switching to simulated mode:', err);
            simulatedMode = true;
            isPlaying = true;
        });
    }

    function pause() {
        if (audioElement) {
            audioElement.pause();
            isPlaying = false;
        }
    }

    function setVolume(val) {
        if (gainNode && audioCtx) {
            gainNode.gain.setTargetAtTime(Math.max(0, Math.min(1, val)), audioCtx.currentTime, 0.1);
        }
    }

    function fadeVolume(targetVal, durationSec) {
        if (gainNode && audioCtx) {
            gainNode.gain.setTargetAtTime(
                Math.max(0, Math.min(1, targetVal)),
                audioCtx.currentTime,
                durationSec / 3
            );
        }
    }

    function update() {
        if (!isPlaying) return;

        // Simulated mode when no audio file is available
        if (simulatedMode) {
            simBeatPhase += 0.06;
            const t = performance.now() / 1000;
            data.bass = 120 + Math.sin(t * 4) * 80 + Math.sin(t * 2.3) * 40;
            data.mid = 100 + Math.sin(t * 3.1) * 60;
            data.high = 80 + Math.sin(t * 5.7) * 50;
            data.bass = Math.max(0, Math.min(255, data.bass));
            data.mid = Math.max(0, Math.min(255, data.mid));
            data.high = Math.max(0, Math.min(255, data.high));
            data.bassNorm = data.bass / 255;
            data.midNorm = data.mid / 255;
            data.highNorm = data.high / 255;
            data.volume = (data.bass + data.mid + data.high) / 765;
            const now = performance.now();
            data.isBeat = (Math.sin(t * 4) > 0.85 && now - lastBeatTime > BEAT_COOLDOWN);
            if (data.isBeat) lastBeatTime = now;
            data.bassScale = 1 + (data.bassNorm * 0.25);
            data.hueShift = data.midNorm * 60;
            data.currentTime = t;
            data.duration = 999;
            return;
        }

        if (!isInitialized) return;

        analyser.getByteFrequencyData(frequencyData);

        const binCount = frequencyData.length;
        const nyquist = audioCtx.sampleRate / 2;
        const binWidth = nyquist / binCount;

        // Bass: 20-150 Hz
        let bassSum = 0;
        let bassCount = 0;
        // Mid: 150-2000 Hz
        let midSum = 0;
        let midCount = 0;
        // High: 2000+ Hz
        let highSum = 0;
        let highCount = 0;

        for (let i = 0; i < binCount; i++) {
            const freq = i * binWidth;
            const val = frequencyData[i];
            if (freq < 150) {
                bassSum += val;
                bassCount++;
            } else if (freq < 2000) {
                midSum += val;
                midCount++;
            } else {
                highSum += val;
                highCount++;
            }
        }

        data.bass = bassCount > 0 ? bassSum / bassCount : 0;
        data.mid = midCount > 0 ? midSum / midCount : 0;
        data.high = highCount > 0 ? highSum / highCount : 0;
        data.bassNorm = data.bass / 255;
        data.midNorm = data.mid / 255;
        data.highNorm = data.high / 255;

        // Overall volume
        let totalSum = 0;
        for (let i = 0; i < binCount; i++) {
            totalSum += frequencyData[i];
        }
        data.volume = (totalSum / binCount) / 255;

        // Beat detection
        bassHistory.push(data.bass);
        if (bassHistory.length > BASS_HISTORY_SIZE) {
            bassHistory.shift();
        }

        const avgBass = bassHistory.reduce((a, b) => a + b, 0) / bassHistory.length;
        const now = performance.now();
        data.isBeat = (
            data.bass > avgBass * BEAT_THRESHOLD &&
            data.bass > 80 &&
            now - lastBeatTime > BEAT_COOLDOWN
        );

        if (data.isBeat) {
            lastBeatTime = now;
        }

        // CSS-ready values
        data.bassScale = 1 + (data.bassNorm * 0.25);
        data.hueShift = data.midNorm * 60;

        // Time tracking
        data.currentTime = audioElement.currentTime;
        data.duration = audioElement.duration || 0;
    }

    function getCurrentTime() {
        return audioElement ? audioElement.currentTime : 0;
    }

    function getDuration() {
        return audioElement ? audioElement.duration || 0 : 0;
    }

    function onEnded(callback) {
        if (audioElement) {
            audioElement.addEventListener('ended', callback);
        }
    }

    function isReady() {
        return isInitialized;
    }

    function getIsPlaying() {
        return isPlaying;
    }

    return {
        data,
        init,
        play,
        pause,
        setVolume,
        fadeVolume,
        update,
        getCurrentTime,
        getDuration,
        onEnded,
        isReady,
        isPlaying: getIsPlaying
    };
})();

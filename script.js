/* ============================================
   MAIN ORCHESTRATOR
   Wires audio, particles, scenes, and UI
   ============================================ */

(function () {
    'use strict';

    // ---- DOM References ----
    const preloader = document.getElementById('preloader');
    const preloaderBar = document.getElementById('preloaderBar');
    const particleCanvas = document.getElementById('particleCanvas');
    const bgMusic = document.getElementById('bgMusic');

    // Scene 1
    const portalText = document.getElementById('portalText');
    const portalRing = document.getElementById('portalRing');
    const btnEnter = document.getElementById('btnEnter');

    // Scene 2
    const nameReveal = document.getElementById('nameReveal');
    const subtitleText = document.getElementById('subtitleText');
    const galaxyBg = document.getElementById('galaxyBg');

    // Scene 4
    const messageLines = document.querySelectorAll('.message-line');

    // Scene 5
    const polaroids = document.querySelectorAll('.polaroid');

    // Scene 6
    const btnLightCandles = document.getElementById('btnLightCandles');
    const btnMakeWish = document.getElementById('btnMakeWish');
    const finalMessage = document.getElementById('finalMessage');
    const svgCandles = document.getElementById('svgCandles');

    // ---- State ----
    let animLoop = null;
    let scene2BeatBurstCount = 0;
    let scene3FireworkTimer = null;
    let scene3HeartTimer = null;
    let messageTimers = [];
    let ambientStarTimer = null;

    // ---- Lottie Animations ----
    let lottieAnimations = {};

    // Inline minimal dancing animation data (simple bouncing figure)
    // We create programmatic "dancers" since we can't rely on external Lottie URLs
    function createDancerAnimation(containerId, hue) {
        const container = document.getElementById(containerId);
        if (!container) return null;

        // Create a CSS-animated dancer
        container.innerHTML = `
            <div style="
                width: 100%; height: 100%;
                display: flex; align-items: flex-end; justify-content: center;
            ">
                <div class="css-dancer" style="--dancer-hue: ${hue};">
                    <div class="dancer-head"></div>
                    <div class="dancer-body"></div>
                    <div class="dancer-arm-l"></div>
                    <div class="dancer-arm-r"></div>
                    <div class="dancer-leg-l"></div>
                    <div class="dancer-leg-r"></div>
                </div>
            </div>
        `;
        return container;
    }

    // ---- Preloader ----
    function simulatePreload() {
        return new Promise(resolve => {
            let progress = 0;
            const interval = setInterval(() => {
                progress += Math.random() * 15 + 5;
                if (progress >= 100) {
                    progress = 100;
                    preloaderBar.style.width = '100%';
                    clearInterval(interval);
                    setTimeout(() => {
                        preloader.classList.add('hidden');
                        resolve();
                    }, 500);
                } else {
                    preloaderBar.style.width = progress + '%';
                }
            }, 200);
        });
    }

    // ---- Scene 1: Portal ----
    function initScene1() {
        const text = 'Initializing Birthday Protocol...';
        let i = 0;
        portalText.textContent = '';

        function typeChar() {
            if (i < text.length) {
                portalText.textContent += text[i];
                i++;
                setTimeout(typeChar, 60 + Math.random() * 40);
            } else {
                // Show portal ring
                setTimeout(() => {
                    portalRing.classList.add('visible');
                }, 400);
                // Show button
                setTimeout(() => {
                    btnEnter.classList.add('visible');
                }, 1200);
            }
        }
        setTimeout(typeChar, 800);
    }

    function handleEnterClick() {
        btnEnter.removeEventListener('click', handleEnterClick);
        btnEnter.style.pointerEvents = 'none';

        // Init audio on user gesture
        AudioEngine.init(bgMusic);

        // Glitch + flash + go to scene 2
        SceneController.goTo(2, { glitch: true, flash: true, duration: 1.0 });

        // Start music after short delay
        setTimeout(() => {
            AudioEngine.play();
        }, 600);
    }

    // ---- Scene 2: Beat Drop ----
    function enterScene2() {
        // Start particle engine
        ParticleEngine.start();

        // Create dancers
        createDancerAnimation('dancer1', 280);
        createDancerAnimation('dancer2', 320);
        createDancerAnimation('dancer3', 200);

        // Reveal name with GSAP
        setTimeout(() => {
            nameReveal.classList.add('visible');
            gsap.fromTo(nameReveal,
                { scale: 0.3, rotateX: 20, opacity: 0 },
                { scale: 1, rotateX: 0, opacity: 1, duration: 1.2, ease: 'elastic.out(1, 0.5)' }
            );
        }, 2000);

        // Subtitle
        setTimeout(() => {
            subtitleText.classList.add('visible');
            gsap.fromTo(subtitleText,
                { y: 20, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.8, ease: 'power2.out' }
            );
        }, 3500);

        // Initial confetti burst
        setTimeout(() => {
            ParticleEngine.emitBurst('confetti', window.innerWidth / 2, window.innerHeight / 3, 60);
        }, 2200);
    }

    function leaveScene2() {
        // cleanup
    }

    // ---- Scene 3: Dancing Celebration ----
    function enterScene3() {
        createDancerAnimation('dancerLarge1', 300);
        createDancerAnimation('dancerLarge2', 220);

        // Create bouncing cake lottie placeholder
        const cakeBounce = document.getElementById('cakeBounce');
        if (cakeBounce) {
            cakeBounce.innerHTML = '<div style="font-size:3rem;animation:bounce 0.6s ease infinite;">🎂</div>';
        }

        // Periodic fireworks
        scene3FireworkTimer = setInterval(() => {
            const x = Math.random() * window.innerWidth;
            const y = Math.random() * (window.innerHeight * 0.5);
            ParticleEngine.emitBurst('firework', x, y, 30);
        }, 3000);

        // Hearts
        scene3HeartTimer = setInterval(() => {
            ParticleEngine.emitRandom('heart', 2);
        }, 800);
    }

    function leaveScene3() {
        if (scene3FireworkTimer) {
            clearInterval(scene3FireworkTimer);
            scene3FireworkTimer = null;
        }
        if (scene3HeartTimer) {
            clearInterval(scene3HeartTimer);
            scene3HeartTimer = null;
        }
    }

    // ---- Scene 4: Emotional Message ----
    function enterScene4() {
        // Lower music volume
        AudioEngine.fadeVolume(0.3, 2);

        // Reveal lines with typing effect
        messageLines.forEach((line, index) => {
            const delay = parseInt(line.dataset.delay) || index * 2000;
            const timer = setTimeout(() => {
                line.classList.add('visible');
                gsap.fromTo(line,
                    { y: 15, opacity: 0 },
                    { y: 0, opacity: 1, duration: 1, ease: 'power2.out' }
                );
            }, delay);
            messageTimers.push(timer);
        });

        // Ambient stars
        ambientStarTimer = setInterval(() => {
            ParticleEngine.emitRandom('star', 3);
        }, 500);
    }

    function leaveScene4() {
        messageTimers.forEach(clearTimeout);
        messageTimers = [];
        if (ambientStarTimer) {
            clearInterval(ambientStarTimer);
            ambientStarTimer = null;
        }
        // Restore volume
        AudioEngine.fadeVolume(0.8, 1.5);
    }

    // ---- Scene 5: Gallery ----
    function enterScene5() {
        // Animate polaroids in
        polaroids.forEach((p, i) => {
            gsap.fromTo(p,
                { scale: 0.8, opacity: 0, y: 30 },
                { scale: 1, opacity: 1, y: 0, duration: 0.5, delay: i * 0.15, ease: 'back.out(1.5)' }
            );

            p.addEventListener('click', () => {
                p.classList.toggle('flipped');
            });
        });

        // Sparkles
        const sparkleInterval = setInterval(() => {
            ParticleEngine.emitRandom('sparkle', 2);
        }, 600);

        SceneController.onLeave(5, () => {
            clearInterval(sparkleInterval);
        });
    }

    // ---- Scene 6: Birthday Cake ----
    function enterScene6() {
        AudioEngine.fadeVolume(0.7, 1);

        const flames = svgCandles.querySelectorAll('.candle-flame');
        const glows = svgCandles.querySelectorAll('.candle-glow');

        btnLightCandles.addEventListener('click', function lightHandler() {
            btnLightCandles.removeEventListener('click', lightHandler);

            // Light candles
            flames.forEach((f, i) => {
                setTimeout(() => {
                    gsap.to(f, { opacity: 1, duration: 0.4, ease: 'power2.out' });
                }, i * 300);
            });
            glows.forEach((g, i) => {
                setTimeout(() => {
                    gsap.to(g, { opacity: 0.4, duration: 0.4, ease: 'power2.out' });
                }, i * 300);
            });

            // Sparkles around cake
            setTimeout(() => {
                const cakeWrapper = document.getElementById('cakeWrapper');
                const rect = cakeWrapper.getBoundingClientRect();
                ParticleEngine.emitBurst('sparkle', rect.left + rect.width / 2, rect.top + 40, 20);
            }, 1000);

            // Show wish button
            setTimeout(() => {
                btnLightCandles.classList.add('hidden');
                btnMakeWish.classList.remove('hidden');
                gsap.fromTo(btnMakeWish, { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.5)' });
            }, 1500);
        });

        btnMakeWish.addEventListener('click', function wishHandler() {
            btnMakeWish.removeEventListener('click', wishHandler);

            // Blow out candles
            flames.forEach(f => {
                gsap.to(f, { opacity: 0, duration: 0.3, ease: 'power2.in' });
            });
            glows.forEach(g => {
                gsap.to(g, { opacity: 0, duration: 0.3, ease: 'power2.in' });
            });

            // Smoke
            const cakeWrapper = document.getElementById('cakeWrapper');
            const rect = cakeWrapper.getBoundingClientRect();
            for (let i = 0; i < 3; i++) {
                setTimeout(() => {
                    ParticleEngine.emitBurst('smoke', rect.left + rect.width * (0.3 + i * 0.2), rect.top + 20, 8);
                }, i * 150);
            }

            // Big sparkle explosion
            setTimeout(() => {
                ParticleEngine.emitBurst('sparkle', window.innerWidth / 2, window.innerHeight / 2, 50);
                ParticleEngine.emitBurst('confetti', window.innerWidth / 2, window.innerHeight / 3, 80);
                ParticleEngine.emitBurst('heart', window.innerWidth / 2, window.innerHeight / 2, 20);
            }, 600);

            // Final message
            setTimeout(() => {
                btnMakeWish.classList.add('hidden');
                finalMessage.classList.remove('hidden');
                finalMessage.classList.add('visible');
                gsap.fromTo(finalMessage,
                    { scale: 0.5, opacity: 0 },
                    { scale: 1, opacity: 1, duration: 1.5, ease: 'elastic.out(1, 0.4)' }
                );
            }, 1200);

            // Continuous celebration
            let celebrationInterval = setInterval(() => {
                ParticleEngine.emitRandom('sparkle', 3);
                ParticleEngine.emitRandom('heart', 1);
            }, 400);

            // Firework finale
            setTimeout(() => {
                for (let i = 0; i < 5; i++) {
                    setTimeout(() => {
                        const x = Math.random() * window.innerWidth;
                        const y = Math.random() * (window.innerHeight * 0.5);
                        ParticleEngine.emitBurst('firework', x, y, 40);
                    }, i * 600);
                }
            }, 2000);
        });
    }

    // ---- Audio-Reactive Loop ----
    function audioReactiveLoop() {
        AudioEngine.update();
        const d = AudioEngine.data;

        if (AudioEngine.isPlaying()) {
            // Update CSS custom properties
            document.documentElement.style.setProperty('--bass-scale', d.bassScale);
            document.documentElement.style.setProperty('--audio-hue', d.hueShift);

            // Beat-reactive particles (scene 2 and 3)
            const scene = SceneController.getCurrent();
            if (d.isBeat) {
                if (scene === 2) {
                    ParticleEngine.emitBurst('confetti',
                        Math.random() * window.innerWidth,
                        Math.random() * window.innerHeight * 0.5,
                        15
                    );
                    scene2BeatBurstCount++;
                } else if (scene === 3) {
                    ParticleEngine.emitBurst('sparkle',
                        Math.random() * window.innerWidth,
                        Math.random() * window.innerHeight,
                        10
                    );
                }
            }

            // High frequency sparkles
            if (d.highNorm > 0.5 && Math.random() < 0.3) {
                ParticleEngine.emitRandom('sparkle', 1);
            }
        }

        animLoop = requestAnimationFrame(audioReactiveLoop);
    }

    // ---- Init ----
    async function boot() {
        // Init systems
        ParticleEngine.init(particleCanvas);
        SceneController.init();

        // Register scene callbacks
        SceneController.onEnter(2, enterScene2);
        SceneController.onLeave(2, leaveScene2);
        SceneController.onEnter(3, enterScene3);
        SceneController.onLeave(3, leaveScene3);
        SceneController.onEnter(4, enterScene4);
        SceneController.onLeave(4, leaveScene4);
        SceneController.onEnter(5, enterScene5);
        SceneController.onEnter(6, enterScene6);

        // Button handler
        btnEnter.addEventListener('click', handleEnterClick);

        // Preload
        await simulatePreload();

        // Start scene 1
        initScene1();

        // Start audio-reactive loop
        audioReactiveLoop();
    }

    // Wait for DOM + libs
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }

})();

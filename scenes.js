/* ============================================
   SCENE CONTROLLER
   Manages scene transitions with GSAP
   ============================================ */

const SceneController = (() => {
    let currentScene = 1;
    let totalScenes = 6;
    let isTransitioning = false;
    let sceneCallbacks = {};
    let flash = null;

    function init() {
        // Create screen flash element
        flash = document.createElement('div');
        flash.className = 'screen-flash';
        document.body.appendChild(flash);

        // Set up nav buttons
        document.querySelectorAll('.scene-nav').forEach(btn => {
            btn.addEventListener('click', () => {
                const next = parseInt(btn.dataset.next);
                if (next) goTo(next);
            });
        });
    }

    function goTo(sceneNum, options = {}) {
        if (isTransitioning || sceneNum === currentScene || sceneNum < 1 || sceneNum > totalScenes) return;
        isTransitioning = true;

        const currentEl = document.getElementById('scene' + currentScene);
        const nextEl = document.getElementById('scene' + sceneNum);
        if (!currentEl || !nextEl) {
            isTransitioning = false;
            return;
        }

        const useFlash = options.flash || false;
        const useGlitch = options.glitch || false;
        const duration = options.duration || 0.8;

        // Trigger leave callback
        if (sceneCallbacks['leave' + currentScene]) {
            sceneCallbacks['leave' + currentScene]();
        }

        if (useGlitch) {
            document.body.classList.add('glitch-active');
            setTimeout(() => document.body.classList.remove('glitch-active'), 400);
        }

        if (useFlash) {
            flash.classList.add('active');
            setTimeout(() => flash.classList.remove('active'), 400);
        }

        // GSAP transition
        const tl = gsap.timeline({
            onComplete: () => {
                currentEl.classList.remove('active');
                currentScene = sceneNum;
                isTransitioning = false;

                // Trigger enter callback
                if (sceneCallbacks['enter' + sceneNum]) {
                    sceneCallbacks['enter' + sceneNum]();
                }
            }
        });

        // Fade out current
        tl.to(currentEl, {
            opacity: 0,
            duration: duration * 0.4,
            ease: 'power2.in'
        });

        // Prepare next
        tl.call(() => {
            nextEl.classList.add('active');
            gsap.set(nextEl, { opacity: 0 });
        });

        // Fade in next
        tl.to(nextEl, {
            opacity: 1,
            duration: duration * 0.6,
            ease: 'power2.out'
        });
    }

    function onEnter(sceneNum, callback) {
        sceneCallbacks['enter' + sceneNum] = callback;
    }

    function onLeave(sceneNum, callback) {
        sceneCallbacks['leave' + sceneNum] = callback;
    }

    function getCurrent() {
        return currentScene;
    }

    function next(options) {
        goTo(currentScene + 1, options);
    }

    return {
        init,
        goTo,
        next,
        onEnter,
        onLeave,
        getCurrent
    };
})();

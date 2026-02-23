/* ============================================
   PARTICLE ENGINE
   Canvas-based particle system with multiple types
   ============================================ */

const ParticleEngine = (() => {
    let canvas, ctx;
    let particles = [];
    let animFrameId = null;
    let isRunning = false;
    const MAX_PARTICLES = 500;

    // Colors
    const COLORS = {
        confetti: ['#ff4ecd', '#a855f7', '#00d4ff', '#fbbf24', '#ff61a6', '#7b61ff', '#06b6d4', '#f472b6'],
        sparkle: ['#ffffff', '#fbbf24', '#ff4ecd', '#00d4ff'],
        heart: ['#ff4ecd', '#ff61a6', '#ec4899', '#f472b6'],
        star: ['rgba(255,255,255,0.8)', 'rgba(168,85,247,0.6)', 'rgba(0,212,255,0.5)'],
        firework: ['#ff4ecd', '#fbbf24', '#00d4ff', '#a855f7', '#ff61a6', '#ffffff'],
        smoke: ['rgba(200,200,220,0.4)', 'rgba(180,180,200,0.3)', 'rgba(160,160,180,0.2)']
    };

    function init(canvasEl) {
        canvas = canvasEl;
        ctx = canvas.getContext('2d');
        resize();
        window.addEventListener('resize', resize);
    }

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = window.innerWidth * dpr;
        canvas.height = window.innerHeight * dpr;
        canvas.style.width = window.innerWidth + 'px';
        canvas.style.height = window.innerHeight + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function randomColor(type) {
        const arr = COLORS[type] || COLORS.confetti;
        return arr[Math.floor(Math.random() * arr.length)];
    }

    function rand(min, max) {
        return Math.random() * (max - min) + min;
    }

    // ---- Particle Creators ----

    function createConfetti(x, y) {
        return {
            type: 'confetti',
            x, y,
            vx: rand(-6, 6),
            vy: rand(-10, -3),
            width: rand(6, 12),
            height: rand(4, 8),
            color: randomColor('confetti'),
            rotation: rand(0, Math.PI * 2),
            rotSpeed: rand(-0.2, 0.2),
            gravity: 0.15,
            life: 1,
            decay: rand(0.005, 0.012),
            opacity: 1
        };
    }

    function createSparkle(x, y) {
        return {
            type: 'sparkle',
            x, y,
            vx: rand(-2, 2),
            vy: rand(-3, -0.5),
            size: rand(1.5, 4),
            color: randomColor('sparkle'),
            life: 1,
            decay: rand(0.015, 0.03),
            opacity: 1,
            twinkle: rand(0, Math.PI * 2)
        };
    }

    function createHeart(x, y) {
        return {
            type: 'heart',
            x, y,
            vx: rand(-1.5, 1.5),
            vy: rand(-3, -1),
            size: rand(8, 16),
            color: randomColor('heart'),
            life: 1,
            decay: rand(0.008, 0.018),
            opacity: 1,
            wobble: rand(0, Math.PI * 2),
            wobbleSpeed: rand(0.03, 0.08)
        };
    }

    function createStar(x, y) {
        return {
            type: 'star',
            x, y,
            vx: rand(-0.3, 0.3),
            vy: rand(-0.5, -0.1),
            size: rand(1, 3),
            color: randomColor('star'),
            life: 1,
            decay: rand(0.002, 0.006),
            opacity: rand(0.3, 0.8),
            twinkle: rand(0, Math.PI * 2)
        };
    }

    function createFirework(x, y) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(2, 8);
        return {
            type: 'firework',
            x, y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: rand(2, 4),
            color: randomColor('firework'),
            life: 1,
            decay: rand(0.015, 0.03),
            opacity: 1,
            gravity: 0.05,
            trail: []
        };
    }

    function createSmoke(x, y) {
        return {
            type: 'smoke',
            x, y,
            vx: rand(-0.5, 0.5),
            vy: rand(-2, -0.5),
            size: rand(5, 15),
            color: randomColor('smoke'),
            life: 1,
            decay: rand(0.01, 0.025),
            opacity: 0.5,
            growth: rand(0.3, 0.8)
        };
    }

    // ---- Emitter ----

    function emit(type, x, y, count) {
        if (typeof x === 'undefined') x = window.innerWidth / 2;
        if (typeof y === 'undefined') y = window.innerHeight / 2;

        const creators = {
            confetti: createConfetti,
            sparkle: createSparkle,
            heart: createHeart,
            star: createStar,
            firework: createFirework,
            smoke: createSmoke
        };

        const creator = creators[type];
        if (!creator) return;

        for (let i = 0; i < count; i++) {
            if (particles.length >= MAX_PARTICLES) {
                particles.shift();
            }
            particles.push(creator(x, y));
        }
    }

    function emitRandom(type, count) {
        for (let i = 0; i < count; i++) {
            const x = rand(0, window.innerWidth);
            const y = rand(0, window.innerHeight);
            emit(type, x, y, 1);
        }
    }

    function emitBurst(type, x, y, count) {
        emit(type, x, y, count);
    }

    // ---- Updaters ----

    function updateParticle(p) {
        p.life -= p.decay;

        switch (p.type) {
            case 'confetti':
                p.vy += p.gravity;
                p.x += p.vx;
                p.y += p.vy;
                p.rotation += p.rotSpeed;
                p.vx *= 0.99;
                p.opacity = p.life;
                break;

            case 'sparkle':
                p.x += p.vx;
                p.y += p.vy;
                p.twinkle += 0.15;
                p.opacity = p.life * (0.5 + 0.5 * Math.sin(p.twinkle));
                break;

            case 'heart':
                p.wobble += p.wobbleSpeed;
                p.x += p.vx + Math.sin(p.wobble) * 0.5;
                p.y += p.vy;
                p.opacity = p.life;
                break;

            case 'star':
                p.x += p.vx;
                p.y += p.vy;
                p.twinkle += 0.05;
                p.opacity = p.life * (0.4 + 0.6 * Math.sin(p.twinkle));
                break;

            case 'firework':
                p.vy += p.gravity;
                p.x += p.vx;
                p.y += p.vy;
                p.vx *= 0.97;
                p.vy *= 0.97;
                p.opacity = p.life;
                if (p.trail.length > 5) p.trail.shift();
                p.trail.push({ x: p.x, y: p.y });
                break;

            case 'smoke':
                p.x += p.vx;
                p.y += p.vy;
                p.size += p.growth;
                p.opacity = p.life * 0.4;
                break;
        }
    }

    // ---- Renderers ----

    function drawHeart(cx, cy, size, color, opacity) {
        ctx.save();
        ctx.globalAlpha = opacity;
        ctx.fillStyle = color;
        ctx.beginPath();
        const s = size / 2;
        ctx.moveTo(cx, cy + s * 0.3);
        ctx.bezierCurveTo(cx, cy - s * 0.3, cx - s, cy - s * 0.3, cx - s, cy + s * 0.1);
        ctx.bezierCurveTo(cx - s, cy + s * 0.6, cx, cy + s, cx, cy + s);
        ctx.bezierCurveTo(cx, cy + s, cx + s, cy + s * 0.6, cx + s, cy + s * 0.1);
        ctx.bezierCurveTo(cx + s, cy - s * 0.3, cx, cy - s * 0.3, cx, cy + s * 0.3);
        ctx.fill();
        ctx.restore();
    }

    function drawStar4(cx, cy, size, color, opacity) {
        ctx.save();
        ctx.globalAlpha = opacity;
        ctx.fillStyle = color;
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
            const angle = (i / 4) * Math.PI * 2 - Math.PI / 2;
            const outerX = cx + Math.cos(angle) * size;
            const outerY = cy + Math.sin(angle) * size;
            const innerAngle = angle + Math.PI / 4;
            const innerX = cx + Math.cos(innerAngle) * size * 0.3;
            const innerY = cy + Math.sin(innerAngle) * size * 0.3;
            if (i === 0) ctx.moveTo(outerX, outerY);
            else ctx.lineTo(outerX, outerY);
            ctx.lineTo(innerX, innerY);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    function renderParticle(p) {
        if (p.opacity <= 0) return;

        switch (p.type) {
            case 'confetti':
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rotation);
                ctx.globalAlpha = p.opacity;
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
                ctx.restore();
                break;

            case 'sparkle':
                drawStar4(p.x, p.y, p.size, p.color, p.opacity);
                break;

            case 'heart':
                drawHeart(p.x, p.y, p.size, p.color, p.opacity);
                break;

            case 'star':
                ctx.save();
                ctx.globalAlpha = p.opacity;
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
                // Glow
                ctx.shadowColor = p.color;
                ctx.shadowBlur = p.size * 3;
                ctx.fill();
                ctx.restore();
                break;

            case 'firework':
                // Trail
                if (p.trail.length > 1) {
                    ctx.save();
                    ctx.strokeStyle = p.color;
                    ctx.lineWidth = p.size * 0.5;
                    ctx.globalAlpha = p.opacity * 0.4;
                    ctx.beginPath();
                    ctx.moveTo(p.trail[0].x, p.trail[0].y);
                    for (let i = 1; i < p.trail.length; i++) {
                        ctx.lineTo(p.trail[i].x, p.trail[i].y);
                    }
                    ctx.stroke();
                    ctx.restore();
                }
                // Head
                ctx.save();
                ctx.globalAlpha = p.opacity;
                ctx.fillStyle = p.color;
                ctx.shadowColor = p.color;
                ctx.shadowBlur = 8;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
                break;

            case 'smoke':
                ctx.save();
                ctx.globalAlpha = p.opacity;
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
                break;
        }
    }

    // ---- Main Loop ----

    function update() {
        if (!isRunning) return;

        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            updateParticle(p);

            if (p.life <= 0) {
                particles.splice(i, 1);
                continue;
            }

            renderParticle(p);
        }

        animFrameId = requestAnimationFrame(update);
    }

    function start() {
        if (isRunning) return;
        isRunning = true;
        update();
    }

    function stop() {
        isRunning = false;
        if (animFrameId) {
            cancelAnimationFrame(animFrameId);
            animFrameId = null;
        }
    }

    function clear() {
        particles = [];
        if (ctx) {
            ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        }
    }

    function getCount() {
        return particles.length;
    }

    return {
        init,
        start,
        stop,
        clear,
        emit,
        emitRandom,
        emitBurst,
        getCount
    };
})();

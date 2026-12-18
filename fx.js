/**
 * 向量動態特效引擎（Canvas 煙火、星星撒花、答對金光粒子）
 */
window.LNY_FX = (() => {
  const canvas = document.getElementById("fx-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const particles = [];
  let rafId = null;
  let fireworkTimer = null;

  const COLORS = [
    "#ef5350",
    "#ffca28",
    "#ff8a65",
    "#f48fb1",
    "#ffd54f",
    "#ff7043",
    "#66bb6a",
    "#4fc3f7",
  ];

  function resize() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener("resize", resize);
  resize();

  function drawStar(c, x, y, r, rot) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.beginPath();
    for (let i = 0; i < 5; i++) {
      const a1 = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      const a2 = a1 + Math.PI / 5;
      c.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
      c.lineTo(Math.cos(a2) * (r * 0.45), Math.sin(a2) * (r * 0.45));
    }
    c.closePath();
    c.fill();
    c.restore();
  }

  function spawnBurst(x, y, count = 26, spread = 6.5) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = (0.45 + Math.random() * 0.85) * spread;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.4,
        gravity: 0.14,
        drag: 0.965,
        size: 5 + Math.random() * 6,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        shape: Math.random() < 0.55 ? "star" : Math.random() < 0.5 ? "circle" : "petal",
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.18,
        alpha: 1,
        decay: 0.016 + Math.random() * 0.012,
      });
    }
    startLoop();
  }

  function spawnFirework(x, y) {
    const palette = [
      ["#ff5252", "#ffd740", "#ffab40"],
      ["#ff7043", "#ffe57f", "#f48fb1"],
      ["#ffca28", "#ef5350", "#fff59d"],
      ["#ec407a", "#ffd54f", "#81d4fa"],
    ][Math.floor(Math.random() * 4)];

    const count = 42;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.15;
      const speed = 2.4 + Math.random() * 5.8;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 0.085,
        drag: 0.96,
        size: 4.5 + Math.random() * 5.5,
        color: palette[i % palette.length],
        shape: i % 3 === 0 ? "star" : "circle",
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.14,
        alpha: 1,
        decay: 0.011 + Math.random() * 0.008,
      });
    }
    startLoop();
  }

  function startCelebrationFireworks() {
    stopCelebrationFireworks();
    const w = window.innerWidth;
    const h = window.innerHeight;
    spawnFirework(w * 0.26, h * 0.28);
    setTimeout(() => spawnFirework(w * 0.74, h * 0.25), 220);
    setTimeout(() => spawnFirework(w * 0.5, h * 0.2), 480);

    let rounds = 0;
    fireworkTimer = setInterval(() => {
      rounds++;
      if (rounds > 7) {
        stopCelebrationFireworks();
        return;
      }
      const rx = w * (0.16 + Math.random() * 0.68);
      const ry = h * (0.16 + Math.random() * 0.36);
      spawnFirework(rx, ry);
    }, 620);
  }

  function stopCelebrationFireworks() {
    if (fireworkTimer) {
      clearInterval(fireworkTimer);
      fireworkTimer = null;
    }
  }

  function startLoop() {
    if (rafId !== null || !ctx) return;
    const tick = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;
        p.alpha -= p.decay;

        if (p.alpha <= 0.02) {
          particles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        if (p.shape === "star") {
          drawStar(ctx, p.x, p.y, p.size, p.rot);
        } else if (p.shape === "petal") {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.9, p.size * 0.5, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      if (particles.length > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };
    rafId = requestAnimationFrame(tick);
  }

  return {
    spawnBurst,
    spawnFirework,
    startCelebrationFireworks,
    stopCelebrationFireworks,
  };
})();

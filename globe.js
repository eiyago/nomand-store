/* Globo pontilhado dourado girando atrás do emblema (canvas, projeção ortográfica). */
(() => {
  const cv = document.getElementById('globe');
  if (!cv || !window.GLOBE_DOTS) return;
  const D = window.GLOBE_DOTS, N = D.length / 2;
  const lat = new Float32Array(N), lon = new Float32Array(N);
  for (let i = 0; i < N; i++) { lat[i] = D[2 * i] / 10 * Math.PI / 180; lon[i] = D[2 * i + 1] / 10 * Math.PI / 180; }
  const cl = Float32Array.from(lat, Math.cos), sl = Float32Array.from(lat, Math.sin);
  const ctx = cv.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tilt = -0.32, ct = Math.cos(tilt), st = Math.sin(tilt);
  let W = 0, R = 0, dpr = 1, rot = +(cv.dataset.rot || -0.9), last = 0, running = false, visible = true;

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.clientWidth; cv.width = cv.height = Math.round(W * dpr);
    R = W * 0.47;
    draw();
  }
  function draw() {
    const c = W / 2;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, W);
    // halo / atmosfera
    const g = ctx.createRadialGradient(c, c, R * .55, c, c, R * 1.06);
    g.addColorStop(0, 'rgba(200,165,90,0)'); g.addColorStop(.86, 'rgba(200,165,90,.07)'); g.addColorStop(1, 'rgba(200,165,90,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c, c, R * 1.06, 0, 7); ctx.fill();
    // esfera escura com luz vinda do alto à esquerda
    const s = ctx.createRadialGradient(c - R * .35, c - R * .4, R * .1, c, c, R);
    s.addColorStop(0, '#1a1712'); s.addColorStop(1, '#070706');
    ctx.fillStyle = s; ctx.beginPath(); ctx.arc(c, c, R, 0, 7); ctx.fill();
    const r0 = Math.max(.45, R / 260);
    const paths = Array.from({length: 20}, () => null);
    for (let i = 0; i < N; i++) {
      const lo = lon[i] + rot;
      const x0 = cl[i] * Math.sin(lo), y0 = sl[i], z0 = cl[i] * Math.cos(lo);
      const y = y0 * ct - z0 * st, z = y0 * st + z0 * ct;
      if (z < 0) continue;
      const px = c + x0 * R, py = c - y * R;
      // luz: mais brilho a noroeste, borda escurece
      const lit = .35 + .65 * Math.max(0, (-x0 * .45 + y * .35 + z * .82));
      const k = Math.min(9, Math.min(1, .25 + z * .9) * lit * 10 | 0) + (z > .55 ? 10 : 0);
      (paths[k] ||= new Path2D()).rect(px - r0, py - r0, r0 * 2, r0 * 2);
    }
    paths.forEach((p, k) => { if (p) { ctx.globalAlpha = (k % 10 + .5) / 10; ctx.fillStyle = k > 9 ? '#e2c88d' : '#c8a55a'; ctx.fill(p); } });
    ctx.globalAlpha = 1;
    // linha do contorno
    ctx.strokeStyle = 'rgba(200,165,90,.22)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(c, c, R, 0, 7); ctx.stroke();
  }
  function loop(t) {
    if (!running) return;
    if (last && t - last < 31) { requestAnimationFrame(loop); return; } // 30 quadros/s bastam para um giro lento
    const dt = Math.min(64, t - (last || t)); last = t;
    rot += dt * 0.00011;           // ~1 volta a cada ~57s
    draw();
    requestAnimationFrame(loop);
  }
  function play() { if (reduce || running || !visible || document.hidden) return; running = true; last = 0; requestAnimationFrame(loop); }
  function stop() { running = false; }
  new ResizeObserver(size).observe(cv);
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? play() : stop(); }).observe(cv);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : play());
  size(); play();
})();

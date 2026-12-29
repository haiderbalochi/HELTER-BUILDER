    function initPhysicsLab() {
      const canvas = document.getElementById('physics-canvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      let w = 0, h = 0, gravityOn = true, dragged = null;
      let lastPointer = { x: 0, y: 0, vx: 0, vy: 0 };

      const LABELS = [
        { text: 'Full-Stack', accent: true },
        { text: 'Web Apps', accent: false },
        { text: 'Ecommerce', accent: false },
        { text: 'AI Products', accent: true },
        { text: 'UI / UX', accent: false },
        { text: 'SEO + JSON-LD', accent: false },
        { text: 'Lahore · PK', accent: true },
        { text: 'Electrobun', accent: false },
        { text: 'Motion Craft', accent: false },
        { text: 'Custom Builds', accent: false }
      ];
      let bodies = [];

      function setupBodies() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const rect = canvas.getBoundingClientRect();
        w = rect.width; h = rect.height;
        canvas.width = w * dpr; canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (!bodies.length) {
          ctx.font = '500 12px "JetBrains Mono", monospace';
          bodies = LABELS.map((item, idx) => {
            const tw = ctx.measureText(item.text).width + 28;
            return {
              text: item.text, accent: item.accent,
              x: 50 + (idx % 5) * ((w - 100) / 4.5) + (Math.random() - 0.5) * 20,
              y: 40 + Math.floor(idx / 5) * 60 + Math.random() * 20,
              vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 2,
              pw: tw, ph: 34, r: Math.min(Math.max(30, tw / 2), 48),
              rot: (Math.random() - 0.5) * 0.25, vrot: (Math.random() - 0.5) * 0.02
            };
          });
        }
      }

      document.getElementById('phys-explode').addEventListener('click', () => {
        
        bodies.forEach(b => { b.vx = (Math.random() - 0.5) * 18; b.vy = -Math.random() * 14 - 4; b.vrot = (Math.random() - 0.5) * 0.14; });
      });
      document.getElementById('phys-gravity').addEventListener('click', (e) => {
        gravityOn = !gravityOn;
        e.target.textContent = gravityOn ? 'Gravity: ON' : 'Gravity: ZERO-G';
        
        if (!gravityOn) bodies.forEach(b => { b.vy -= 3; b.vx += (Math.random() - 0.5) * 4; });
      });

      function getPos(e) {
        const r = canvas.getBoundingClientRect();
        const pt = e.touches ? e.touches[0] : e;
        return { x: pt.clientX - r.left, y: pt.clientY - r.top };
      }
      function onDown(e) {
        const pos = getPos(e);
        lastPointer = { x: pos.x, y: pos.y, vx: 0, vy: 0 };
        for (let i = bodies.length - 1; i >= 0; i--) {
          if (Math.hypot(pos.x - bodies[i].x, pos.y - bodies[i].y) < bodies[i].r + 8) { dragged = bodies[i];  break; }
        }
      }
      function onMove(e) {
        if (!dragged) return;
        const pos = getPos(e);
        lastPointer.vx = (pos.x - lastPointer.x) * 0.7;
        lastPointer.vy = (pos.y - lastPointer.y) * 0.7;
        lastPointer.x = pos.x; lastPointer.y = pos.y;
        dragged.x = pos.x; dragged.y = pos.y;
        dragged.vx = lastPointer.vx; dragged.vy = lastPointer.vy;
      }
      function onUp() {
        if (dragged) {
          dragged.vx = Math.max(-22, Math.min(22, lastPointer.vx * 1.4));
          dragged.vy = Math.max(-22, Math.min(22, lastPointer.vy * 1.4));
          dragged = null;
        }
      }

      canvas.addEventListener('mousedown', onDown);
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
      canvas.addEventListener('touchstart', onDown, { passive: true });
      window.addEventListener('touchmove', onMove, { passive: true });
      window.addEventListener('touchend', onUp);
      window.addEventListener('resize', setupBodies);
      setupBodies();

      let active=false, frame;
      function step() {
        if (!active) return;
        ctx.clearRect(0, 0, w, h);
        const isDark = document.documentElement.classList.contains('dark');
        for (let i = 0; i < bodies.length; i++) {
          const b = bodies[i];
          if (b !== dragged) {
            if (gravityOn) b.vy += 0.36;
            b.vx *= gravityOn ? 0.992 : 0.997; b.vy *= gravityOn ? 0.992 : 0.997;
            b.x += b.vx; b.y += b.vy; b.rot += b.vrot; b.vrot *= 0.96;
            const halfW = b.pw / 2, halfH = b.ph / 2;
            if (b.x - halfW < 8) { b.x = halfW + 8; b.vx *= -0.72; }
            if (b.x + halfW > w - 8) { b.x = w - halfW - 8; b.vx *= -0.72; }
            if (b.y - halfH < 8) { b.y = halfH + 8; b.vy *= -0.72; }
            if (b.y + halfH > h - 8) { b.y = h - halfH - 8; b.vy *= -0.62; b.vx *= 0.92; b.rot *= 0.9; }
          }
        }
        for (let i = 0; i < bodies.length; i++) {
          for (let j = i + 1; j < bodies.length; j++) {
            const a = bodies[i], b = bodies[j];
            const dx = b.x - a.x, dy = b.y - a.y;
            const dist = Math.hypot(dx, dy) || 0.001;
            const minDist = (a.pw + b.pw) * 0.29;
            if (dist < minDist) {
              const nx = dx / dist, ny = dy / dist, overlap = (minDist - dist) * 0.5;
              if (a !== dragged) { a.x -= nx * overlap; a.y -= ny * overlap; }
              if (b !== dragged) { b.x += nx * overlap; b.y += ny * overlap; }
              const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
              if (rel < 0) {
                const imp = -rel * 0.72;
                if (a !== dragged) { a.vx -= imp * nx; a.vy -= imp * ny; }
                if (b !== dragged) { b.vx += imp * nx; b.vy += imp * ny; }
              }
            }
          }
        }
        ctx.font = '500 12px "JetBrains Mono", monospace';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        bodies.forEach(b => {
          ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot);
          ctx.beginPath(); ctx.roundRect(-b.pw / 2, -b.ph / 2, b.pw, b.ph, 17);
          if (b.accent) { ctx.fillStyle = '#FF5722'; ctx.fill(); ctx.fillStyle = '#FFFFFF'; }
          else {
            ctx.fillStyle = isDark ? '#18181F' : '#F2F2EE'; ctx.fill();
            ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.16)' : 'rgba(16,16,18,0.15)';
            ctx.lineWidth = 1; ctx.stroke();
            ctx.fillStyle = isDark ? '#F5F5F7' : '#101012';
          }
          ctx.fillText(b.text, 0, 0.5); ctx.restore();
        });
        frame=requestAnimationFrame(step);
      }
      new IntersectionObserver(([entry])=>{active=entry.isIntersecting;cancelAnimationFrame(frame);if(active)step()}).observe(canvas);
    }
initPhysicsLab()
document.getElementById('xray').onclick=e=>{
 const enabled=document.body.classList.toggle('wire')
 e.target.textContent=enabled?'Exit X-ray':'X-ray view'
}

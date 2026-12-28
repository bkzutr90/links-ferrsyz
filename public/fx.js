// Pantulan cahaya pada tombol mengikuti jari / kursor
for (const ev of ["pointermove", "pointerdown"])
  addEventListener(ev, e => {
    const b = e.target.closest(".btn");
    if (!b) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty("--x", e.clientX - r.left + "px");
    b.style.setProperty("--y", e.clientY - r.top + "px");
  }, { passive: true });

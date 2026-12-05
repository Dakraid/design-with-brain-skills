// Reusable Apple-style SVG dimensional drawing kit (MIT License).
// Supports both crisp monochrome and flat palette-mapped component color variables (C# + legend).
// Works inline inside a standalone HTML sheet or imported as an ES module.
export function createDrawingKit(doc = document) {
  const NS = 'http://www.w3.org/2000/svg';
  let sv, A, HAT, uid = 0;

  function mk(tag, attrs, parent) {
    const el = doc.createElementNS(NS, tag);
    for (const k in attrs) {
      if (attrs[k] != null) el.setAttribute(k, attrs[k]);
    }
    (parent || sv).appendChild(el);
    return el;
  }

  function tx(x, y, str, cls, attrs, parent) {
    const t = mk('text', Object.assign({ x, y, class: cls || 'dt' }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }

  function rr(x, y, w, h, r, cls, parent, fill) {
    const el = mk('rect', { x, y, width: w, height: h, rx: r || 0, class: cls }, parent);
    if (fill) el.style.fill = fill;
    return el;
  }

  function xbox(x, y, w, h, parent) {
    rr(x, y, w, h, 0, 'thin', parent);
    mk('path', { d: `M${x},${y} L${x + w},${y + h} M${x + w},${y} L${x},${y + h}`, class: 'thin' }, parent);
  }

  function begin(svgOrId) {
    sv = typeof svgOrId === 'string' ? doc.getElementById(svgOrId) : svgOrId;
    sv.innerHTML = '';
    const n = uid++;
    const defs = mk('defs', {});
    const m = mk('marker', {
      id: 'ar' + n, viewBox: '0 0 10 10', refX: 10, refY: 5,
      markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse', markerUnits: 'userSpaceOnUse',
    }, defs);
    mk('path', { d: 'M0,1.7 L10,5 L0,8.3 z', class: 'arrow' }, m);

    const pt = mk('pattern', {
      id: 'hat' + n, width: 5, height: 5, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)',
    }, defs);
    mk('line', { x1: 0, y1: 0, x2: 0, y2: 5, class: 'hl' }, pt);

    A = `url(#ar${n})`;
    HAT = `url(#hat${n})`;
    rr(20, 20, 1660, 1020, 16, 'border');
    return { arrow: A, hatch: HAT, svg: sv };
  }

  function dimH(x1, x2, y, e1, e2, label, opts) {
    const o = typeof opts === 'string' ? { c: opts } : (opts || {});
    [[x1, e1], [x2, e2]].forEach(([x, e]) => {
      if (e == null) return;
      const s = Math.sign(y - e) || 1;
      mk('line', { x1: x, y1: e + s * 3, x2: x, y2: y + s * 5, class: 'ext' });
    });
    if (x2 - x1 >= 28) {
      mk('line', { x1, y1: y, x2, y2: y, class: 'dl', 'marker-start': A, 'marker-end': A });
    } else {
      mk('line', { x1: x1 - 13, y1: y, x2: x1, y2: y, class: 'dl', 'marker-end': A });
      mk('line', { x1: x2 + 13, y1: y, x2: x2, y2: y, class: 'dl', 'marker-end': A });
      mk('line', { x1, y1: y, x2, y2: y, class: 'dl' });
    }
    tx((x1 + x2) / 2 + (o.dx || 0), (o.below ? y + 13 : y - 4) + (o.dy || 0), label, o.c || 'dt', { 'text-anchor': 'middle' });
  }

  function dimV(y1, y2, x, e1, e2, label, opts) {
    const o = typeof opts === 'string' ? { c: opts } : (opts || {});
    [[y1, e1], [y2, e2]].forEach(([y, e]) => {
      if (e == null) return;
      const s = Math.sign(x - e) || 1;
      mk('line', { x1: e + s * 3, y1: y, x2: x + s * 5, y2: y, class: 'ext' });
    });
    if (y2 - y1 >= 28) {
      mk('line', { x1: x, y1, x2: x, y2, class: 'dl', 'marker-start': A, 'marker-end': A });
    } else {
      mk('line', { x1: x, y1: y1 - 13, x2: x, y2: y1, class: 'dl', 'marker-end': A });
      mk('line', { x1: x, y1: y2 + 13, x2: x, y2: y2, class: 'dl', 'marker-end': A });
      mk('line', { x1: x, y1, x2: x, y2, class: 'dl' });
    }
    const mid = (y1 + y2) / 2;
    if (o.side) {
      const r = o.side === 'r';
      tx(r ? x + 6 : x - 6, mid + 4 + (o.dy || 0), label, o.c || 'dt', { 'text-anchor': r ? 'start' : 'end' });
    } else {
      tx(x - 5, mid, label, o.c || 'dt', { 'text-anchor': 'middle', transform: `rotate(-90 ${x - 5} ${mid})` });
    }
  }

  function callout(px, py, ex, ey, label, dir, cls) {
    const s = dir || (ex >= px ? 1 : -1);
    mk('circle', { cx: px, cy: py, r: 1.8, class: 'dot' });
    mk('polyline', { points: `${px},${py} ${ex},${ey} ${ex + s * 10},${ey}`, class: 'lead' });
    tx(ex + s * 14, ey + 4, label, cls || 'dt', { 'text-anchor': s > 0 ? 'start' : 'end' });
  }

  // Color variable pointer: dot + leader + flat color swatch chip + variable label (e.g. "C3 · ACCENT").
  function colorCallout(px, py, ex, ey, label, swatchColor, dir, cls) {
    const s = dir || (ex >= px ? 1 : -1);
    mk('circle', { cx: px, cy: py, r: 1.8, class: 'dot' });
    mk('polyline', { points: `${px},${py} ${ex},${ey} ${ex + s * 10},${ey}`, class: 'lead' });
    const sx = s > 0 ? ex + 13 : ex - 22;
    rr(sx, ey - 4.5, 9, 9, 1.5, 'swatch', null, swatchColor);
    tx(s > 0 ? sx + 13 : sx - 4, ey + 3.5, label, cls || 'dt', { 'text-anchor': s > 0 ? 'start' : 'end' });
  }

  function rad(cx, cy, r, corner, label, len = 22) {
    const sx = corner.includes('l') ? -1 : 1;
    const sy = corner.includes('t') ? -1 : 1;
    const ox = cx - sx * r;
    const oy = cy - sy * r;
    const px = ox + sx * r * Math.SQRT1_2;
    const py = oy + sy * r * Math.SQRT1_2;
    callout(px, py, px + sx * len, py + sy * len, label, sx);
  }

  function nb(x, y, n) {
    mk('rect', { x: x - 6, y: y - 6, width: 12, height: 12, class: 'nb' });
    tx(x, y + 3.5, String(n), 'nbt', { 'text-anchor': 'middle' });
  }

  function slotLabel(x, y, w, h, label, align, textColor) {
    const el = tx(align === 'l' ? x + 6 : x + w / 2, y + h / 2 + 3.2, label, 'sl', { 'text-anchor': align === 'l' ? 'start' : 'middle' });
    if (textColor) el.style.fill = textColor;
    return el;
  }

  function title(x, y, heading, subtitle) {
    tx(x, y, heading, 'vt', { 'text-anchor': 'middle' });
    if (subtitle) tx(x, y + 14, subtitle, 'dts', { 'text-anchor': 'middle' });
  }

  function notes(list, nx = 50, ny = 58) {
    tx(nx, ny, 'NOTES:', 'nth');
    tx(nx + 62, ny, '(UNLESS OTHERWISE SPECIFIED)', 'nt');
    list.forEach(([n, text], i) => {
      const y = ny + 30 + i * 24;
      if (n) { nb(nx + 6, y - 4, n); tx(nx + 22, y, text, 'nt'); }
      else tx(nx, y, text, 'nt');
    });
  }

  function table(x, y, heading, rows, widths = [40, 88, 96]) {
    const rh = 17;
    tx(x, y - 8, heading, 'vt');
    const all = [['Code', 'Variable', 'Value']].concat(rows);
    all.forEach((r, i) => {
      let cx = x;
      r.forEach((cell, j) => {
        mk('rect', { x: cx, y: y + i * rh, width: widths[j], height: rh, class: 'thin' });
        tx(cx + (j ? widths[j] / 2 : 6), y + i * rh + 12, cell, i ? 'tc' : 'th', { 'text-anchor': j ? 'middle' : 'start' });
        cx += widths[j];
      });
    });
    return y + all.length * rh + 36;
  }

  // Flat-color palette legend with intended color scheme and variable assignments.
  // entries: [{ code: 'C1', role: 'background', value: '#ffffff', swatch?: '#ffffff', dark?: '#121211' }, ...]
  function paletteLegend(x, y, entries, opts = {}) {
    const scheme = opts.scheme || 'LIGHT';
    const heading = opts.title || 'Color palette';
    const hasDual = entries.some((e) => e.dark);
    const ws = opts.widths || (hasDual ? [34, 72, 118] : [36, 82, 106]);
    const rh = 19;
    tx(x, y - 16, heading, 'vt');
    tx(x, y - 4, `SCHEME: ${scheme}`, 'dts');

    const header = ['Code', 'Role', hasDual ? 'Light / Dark' : 'Value'];
    let cx = x;
    header.forEach((cell, j) => {
      mk('rect', { x: cx, y, width: ws[j], height: rh, class: 'thin' });
      tx(cx + (j ? ws[j] / 2 : 6), y + 13, cell, 'th', { 'text-anchor': j ? 'middle' : 'start' });
      cx += ws[j];
    });

    entries.forEach((e, idx) => {
      const ry = y + (idx + 1) * rh;
      cx = x;
      mk('rect', { x: cx, y: ry, width: ws[0], height: rh, class: 'thin' });
      tx(cx + 6, ry + 13, e.code, 'tc', { 'text-anchor': 'start' });
      cx += ws[0];

      mk('rect', { x: cx, y: ry, width: ws[1], height: rh, class: 'thin' });
      tx(cx + 6, ry + 13, e.role, 'tc', { 'text-anchor': 'start' });
      cx += ws[1];

      mk('rect', { x: cx, y: ry, width: ws[2], height: rh, class: 'thin' });
      const sw1 = e.swatch || e.value;
      rr(cx + 5, ry + 4.5, 10, 10, 1.5, 'swatch', null, sw1);
      if (hasDual && e.dark) {
        rr(cx + 17, ry + 4.5, 10, 10, 1.5, 'swatch', null, e.dark);
        tx(cx + 31, ry + 13, `${e.value} / ${e.dark}`, 'tc', { 'text-anchor': 'start' });
      } else {
        tx(cx + 20, ry + 13, e.value, 'tc', { 'text-anchor': 'start' });
      }
    });

    return y + (entries.length + 1) * rh + 36;
  }

  function detailRef(cx, cy, r, label, lx, ly) {
    mk('circle', { cx, cy, r, class: 'ph' });
    const a = Math.atan2(ly - cy, lx - cx);
    mk('line', { x1: cx + r * Math.cos(a), y1: cy + r * Math.sin(a), x2: lx, y2: ly, class: 'lead' });
    tx(lx + (lx < cx ? -4 : 4), ly + 4, label, 'dts', { 'text-anchor': lx < cx ? 'end' : 'start' });
  }

  // Side-by-side interactive state progression (monochrome or flat palette-assigned).
  function stateStrip(x, y, states, opts = {}) {
    const w = opts.width || 110;
    const h = opts.height || 52;
    const gap = opts.gap || 36;
    const r = opts.radius || 8;
    states.forEach((st, i) => {
      const sx = x + i * (w + gap);
      if (st.focusRing) {
        const ring = rr(sx - 4, y - 4, w + 8, h + 8, r + 3, 'env');
        if (typeof st.focusRing === 'string') ring.style.stroke = st.focusRing;
      }
      if (st.hatched) rr(sx, y, w, h, r, 'hs').setAttribute('fill', HAT);
      else rr(sx, y, w, h, r, st.fillClass || 'obj', null, st.fill);
      if (st.innerSlot !== false) rr(sx + 10, y + 14, w - 20, h - 28, 2, 'slot');
      const lbl = tx(sx + w / 2, y + h / 2 + 3, st.code || st.name, 'sl', { 'text-anchor': 'middle' });
      if (st.textColor) lbl.style.fill = st.textColor;
      tx(sx + w / 2, y + h + 16, st.name, 'dts', { 'text-anchor': 'middle' });
      if (st.note) tx(sx + w / 2, y + h + 28, st.note, 'sl', { 'text-anchor': 'middle' });
      if (i < states.length - 1) {
        const ax1 = sx + w + 5;
        const ax2 = sx + w + gap - 5;
        const ay = y + h / 2;
        mk('line', { x1: ax1, y1: ay, x2: ax2, y2: ay, class: 'dl', 'marker-end': A });
        if (st.transition) tx((ax1 + ax2) / 2, ay - 6, st.transition, 'dts', { 'text-anchor': 'middle' });
      }
    });
    if (opts.title) {
      const totalW = states.length * w + (states.length - 1) * gap;
      title(x + totalW / 2, y + h + 52, opts.title, opts.subtitle);
    }
  }

  // Proportional responsive viewport frames (e.g. 375 / 768 / 1280 / 1440) with column guides.
  function breakpointStrip(x, y, frames, opts = {}) {
    const scale = opts.scale || 0.11;
    const gap = opts.gap || 28;
    let cx = x;
    let maxH = 0;
    frames.forEach((f) => {
      const fw = Math.round(f.width * scale);
      const fh = Math.round((f.height || 720) * scale);
      maxH = Math.max(maxH, fh);
      rr(cx, y, fw, fh, 4, 'obj', null, f.fill);
      const cols = f.cols || 4;
      const pad = 6;
      const cw = (fw - pad * 2) / cols;
      for (let c = 1; c < cols; c++) {
        mk('line', { x1: cx + pad + c * cw, y1: y + 12, x2: cx + pad + c * cw, y2: y + fh - 6, class: 'cl' });
      }
      if (f.nav === 'rail') rr(cx + 3, y + 3, 12, fh - 6, 2, 'well', null, f.navFill);
      if (f.nav === 'bottom') rr(cx + 3, y + fh - 12, fw - 6, 9, 2, 'well', null, f.navFill);
      if (f.nav === 'top') rr(cx + 3, y + 3, fw - 6, 9, 2, 'well', null, f.navFill);
      tx(cx + fw / 2, y - 6, `${f.code || ''} · ${f.width}`, 'dts', { 'text-anchor': 'middle' });
      tx(cx + fw / 2, y + fh + 14, `${cols} COL`, 'sl', { 'text-anchor': 'middle' });
      if (f.note) tx(cx + fw / 2, y + fh + 25, f.note, 'sl', { 'text-anchor': 'middle' });
      cx += fw + gap;
    });
    if (opts.title) {
      title(x + (cx - gap - x) / 2, y + maxH + 46, opts.title, opts.subtitle);
    }
  }

  return {
    begin, mk, tx, rr, xbox, dimH, dimV, callout, colorCallout, rad, nb,
    slotLabel, title, notes, table, paletteLegend, detailRef, stateStrip, breakpointStrip,
    get hatch() { return HAT; },
    get arrow() { return A; },
  };
}

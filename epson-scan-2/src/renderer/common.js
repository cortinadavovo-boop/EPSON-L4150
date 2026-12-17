'use strict';
// Caixa de mensagem no estilo do Windows (usada dentro das janelas do simulador).
function showModal(opts) {
  const o = Object.assign({ kind: 'info', title: '', paragraphs: [], buttons: ['OK'] }, opts);
  return new Promise((resolve) => {
    if (document.querySelector('.overlay')) { resolve(null); return; }
    const icons = { error: '\u2715', info: 'i', warn: '!' };
    const overlay = document.createElement('div');
    overlay.className = 'overlay';
    const dlg = document.createElement('div');
    dlg.className = 'dlg';
    dlg.setAttribute('role', 'alertdialog');

    const title = document.createElement('div');
    title.className = 'dlg-title';
    title.textContent = o.title;

    const body = document.createElement('div');
    body.className = 'dlg-body';
    const icon = document.createElement('div');
    icon.className = 'dlg-icon ' + o.kind;
    icon.textContent = icons[o.kind] || 'i';
    const text = document.createElement('div');
    text.className = 'dlg-text';
    o.paragraphs.forEach((t) => {
      const p = document.createElement('p');
      p.textContent = t;
      text.appendChild(p);
    });
    body.append(icon, text);

    const foot = document.createElement('div');
    foot.className = 'dlg-foot';
    const close = (value) => {
      document.removeEventListener('keydown', onKey, true);
      overlay.remove();
      resolve(value);
    };
    const btns = o.buttons.map((label, i) => {
      const b = document.createElement('button');
      b.className = 'btn' + (i === 0 ? ' default' : '');
      b.textContent = label;
      b.addEventListener('click', () => close(i));
      foot.appendChild(b);
      return b;
    });
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(o.buttons.length - 1); }
    }
    document.addEventListener('keydown', onKey, true);

    dlg.append(title, body, foot);
    overlay.appendChild(dlg);
    document.body.appendChild(overlay);
    btns[0].focus();
  });
}
window.showModal = showModal;

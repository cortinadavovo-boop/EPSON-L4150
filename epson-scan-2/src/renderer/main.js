'use strict';
const $ = (id) => document.getElementById(id);
const TITLE = 'Epson Scan 2';
let scanners = [];
let busy = false;

async function loadScanners() {
  try { scanners = await window.api.getScanners(); } catch (_) { scanners = []; }
  const sel = $('scanner');
  sel.textContent = '';
  if (!scanners.length) {
    const o = document.createElement('option');
    o.textContent = '(Nenhum scanner)';
    o.value = '';
    sel.appendChild(o);
  } else {
    scanners.forEach((s) => {
      const o = document.createElement('option');
      o.textContent = s.name;
      o.value = s.name;
      sel.appendChild(o);
    });
  }
}

function noScanner() {
  window.api.playError();
  return window.showModal({
    kind: 'error', title: TITLE,
    paragraphs: [
      'Não foi possível encontrar o scanner.',
      'Clique em "Definições do scanner" e use "Adicionar" para registrar o scanner EPSON L4150 Series.'
    ]
  });
}

// Janela de andamento no estilo do Windows. Resolve true ao concluir, false se cancelada.
function progress(title, text, ms) {
  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.className = 'overlay';
    overlay.innerHTML = '<div class="dlg"><div class="dlg-title"></div><div class="dlg-body pbody"><p class="ptxt"></p><div class="bar-wrap"><div class="bar-fill"></div></div></div><div class="dlg-foot"><button class="btn">Cancelar</button></div></div>';
    overlay.querySelector('.dlg-title').textContent = title;
    overlay.querySelector('.ptxt').textContent = text;
    const fill = overlay.querySelector('.bar-fill');
    const t0 = Date.now();
    const finish = (ok) => { clearInterval(iv); overlay.remove(); resolve(ok); };
    const iv = setInterval(() => {
      const p = Math.min(100, ((Date.now() - t0) / ms) * 100);
      fill.style.width = p + '%';
      if (p >= 100) finish(true);
    }, 50);
    overlay.querySelector('.btn').addEventListener('click', () => finish(false));
    document.body.appendChild(overlay);
  });
}

function drawSheet() {
  const lines = [];
  for (let i = 0; i < 22; i++) {
    const w = 100 + ((i * 37) % 66);
    lines.push('<rect x="22" y="' + (118 + i * 12) + '" width="' + w + '" height="4" fill="#9aa3ad"/>');
  }
  $('sheet').innerHTML =
    '<svg viewBox="0 0 210 297" xmlns="http://www.w3.org/2000/svg">' +
    '<rect width="210" height="297" fill="#fff"/>' +
    '<rect x="22" y="22" width="90" height="10" fill="#1d3a8a"/>' +
    '<rect x="22" y="38" width="60" height="4" fill="#c0392b"/>' +
    '<rect x="128" y="22" width="60" height="60" fill="#2e86c1"/>' +
    '<rect x="136" y="46" width="44" height="30" fill="#f4d03f"/>' +
    '<rect x="22" y="62" width="100" height="40" fill="#dfe6ee"/>' + lines.join('') + '</svg>';
  const t = $('itype').value;
  $('sheet').className = 'sheet' + (t.startsWith('Escala') ? ' gray' : t.startsWith('Preto') ? ' bw' : '');
  $('sheet').hidden = false;
  $('pvempty').hidden = true;
}

function setBusy(b) {
  busy = b;
  ['btnPreview', 'btnScan', 'btnSettings'].forEach((id) => { $(id).disabled = b; });
}

async function run(kind) {
  if (busy) return;
  if (!$('scanner').value) { await noScanner(); return; }
  setBusy(true);
  if (kind === 'preview') {
    $('status').textContent = 'A pré-visualizar...';
    const ok = await progress(TITLE, 'A pré-visualizar...', 1800);
    if (ok) { drawSheet(); $('status').textContent = 'Pré-visualização concluída.'; }
    else $('status').textContent = 'Operação cancelada.';
  } else {
    $('status').textContent = 'A digitalizar (' + $('res').value + ', ' + $('itype').value + ', ' + $('fmt').value + ')...';
    const ok = await progress(TITLE, 'A digitalizar... Página 1', 4200);
    if (ok) {
      drawSheet();
      $('status').textContent = 'Digitalização concluída.';
      await window.showModal({ kind: 'info', title: TITLE, paragraphs: ['Digitalização concluída.'] });
    } else $('status').textContent = 'Operação cancelada.';
  }
  setBusy(false);
}

$('btnSettings').addEventListener('click', () => window.api.openSettings());
$('btnPreview').addEventListener('click', () => run('preview'));
$('btnScan').addEventListener('click', () => run('scan'));
$('btnClose').addEventListener('click', () => window.close());
$('itype').addEventListener('change', () => { if (!$('sheet').hidden) drawSheet(); });
window.api.onScannersChanged(loadScanners);
loadScanners();

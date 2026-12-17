'use strict';
const $ = (id) => document.getElementById(id);
let list = [];
let sel = -1;

function render() {
  const body = $('rows');
  body.textContent = '';
  list.forEach((s, i) => {
    const tr = document.createElement('tr');
    if (i === sel) tr.className = 'sel';
    [s.name, s.model, s.conn].forEach((t) => {
      const td = document.createElement('td');
      td.textContent = t;
      tr.appendChild(td);
    });
    tr.appendChild(document.createElement('td'));
    tr.addEventListener('click', () => { sel = i; render(); });
    body.appendChild(tr);
  });
  $('btnDel').disabled = sel < 0;
}

async function init() {
  try { list = (await window.api.getScanners()).map((x) => Object.assign({}, x)); } catch (_) { list = []; }
  render();
}

$('btnAdd').addEventListener('click', () => {
  $('aName').value = 'EPSON ' + $('aModel').value;
  $('addDlg').hidden = false;
  $('aName').focus();
});
$('aModel').addEventListener('change', () => { $('aName').value = 'EPSON ' + $('aModel').value; });
$('aCancel').addEventListener('click', () => { $('addDlg').hidden = true; });
$('aOk').addEventListener('click', () => {
  const name = $('aName').value.trim();
  if (!name) { $('aName').focus(); return; }
  list.push({ name, model: $('aModel').value, conn: $('aConn').value });
  sel = list.length - 1;
  $('addDlg').hidden = true;
  render();
});
$('btnDel').addEventListener('click', () => {
  if (sel < 0) return;
  list.splice(sel, 1);
  sel = -1;
  render();
});
$('btnRefresh').addEventListener('click', render);
$('btnOk').addEventListener('click', () => window.api.saveScanners(list));
$('btnCancel').addEventListener('click', () => window.api.cancelSettings());
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!$('addDlg').hidden) $('addDlg').hidden = true; else window.api.cancelSettings();
  }
});
init();

'use strict';
// Som nativo de erro do Windows via MessageBeep(MB_ICONHAND), chamado em um
// PowerShell residente (sem janela) para evitar atraso a cada toque.
const { spawn } = require('child_process');
const { shell } = require('electron');

let ps = null;

const SCRIPT = [
  "Add-Type -Namespace Win -Name Snd -MemberDefinition '[DllImport(\"user32.dll\")] public static extern bool MessageBeep(uint type);'",
  "while (($l = [Console]::In.ReadLine()) -ne $null) { if ($l -eq 'error') { [Win.Snd]::MessageBeep(0x10) | Out-Null } }"
].join('\n');

function start() {
  if (process.platform !== 'win32' || ps) return;
  try {
    ps = spawn('powershell.exe',
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand',
       Buffer.from(SCRIPT, 'utf16le').toString('base64')],
      { windowsHide: true, stdio: ['pipe', 'ignore', 'ignore'] });
    ps.on('error', () => { ps = null; });
    ps.on('exit', () => { ps = null; });
  } catch (_) { ps = null; }
}

function playError() {
  if (ps && ps.stdin && ps.stdin.writable) {
    try { ps.stdin.write('error\n'); return; } catch (_) { /* cai no fallback */ }
  }
  shell.beep();
}

function dispose() {
  if (ps) { try { ps.kill(); } catch (_) {} ps = null; }
}

module.exports = { start, playError, dispose };

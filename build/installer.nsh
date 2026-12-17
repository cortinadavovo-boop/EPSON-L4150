!macro customUnInstall
  nsExec::Exec `powershell.exe -NoProfile -NonInteractive -WindowStyle Hidden -Command "Remove-Printer -Name 'EPSON L4150 Series' -ErrorAction SilentlyContinue"`
!macroend

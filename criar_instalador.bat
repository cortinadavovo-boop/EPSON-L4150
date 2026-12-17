@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
title Criar executaveis - Simulador Epson L4150
set FALHA=0

echo ==================================================
echo  Simulador Epson L4150 - Gerador de executaveis
echo ==================================================

where node >nul 2>nul
if errorlevel 1 (
  echo [ERRO] Node.js nao encontrado. Instale a versao LTS em https://nodejs.org e execute novamente.
  pause
  exit /b 1
)

if not exist entrega mkdir entrega

echo.
echo ===== EPSON STATUS MONITOR =====
echo [1/4] Instalando dependencias (requer internet na primeira vez)...
call npm install
if errorlevel 1 goto erro
if exist dist rmdir /s /q dist

echo [2/4] Gerando "Epson Status Monitor.exe" (portatil)...
call npm run dist:portable
if errorlevel 1 set FALHA=1
if exist "dist\Epson Status Monitor.exe" copy /y "dist\Epson Status Monitor.exe" "entrega\" >nul

echo [3/4] Gerando "Instalador_Epson_L4150.exe"...
call npm run dist:setup
if errorlevel 1 set FALHA=1
if exist "dist\Instalador_Epson_L4150.exe" copy /y "dist\Instalador_Epson_L4150.exe" "entrega\" >nul

echo.
echo ===== EPSON SCAN 2 =====
pushd epson-scan-2
call npm install
if errorlevel 1 (popd & goto erro)
if exist dist rmdir /s /q dist

echo [4/4] Gerando "Epson Scan 2.exe" e "Instalador_Epson_Scan_2.exe"...
call npm run dist:portable
if errorlevel 1 set FALHA=1
call npm run dist:setup
if errorlevel 1 set FALHA=1
popd
if exist "epson-scan-2\dist\Epson Scan 2.exe" copy /y "epson-scan-2\dist\Epson Scan 2.exe" "entrega\" >nul
if exist "epson-scan-2\dist\Instalador_Epson_Scan_2.exe" copy /y "epson-scan-2\dist\Instalador_Epson_Scan_2.exe" "entrega\" >nul

echo.
echo ==================================================
echo Arquivos na pasta "entrega":
dir /b entrega
echo ==================================================
if "%FALHA%"=="1" (
  echo.
  echo [ATENCAO] Algum arquivo nao foi gerado. Copie a mensagem de erro em vermelho acima e envie para corrigir.
)
explorer "%~dp0entrega"
pause
exit /b 0

:erro
echo.
echo [ERRO] Falha ao instalar dependencias. Veja as mensagens acima.
pause
exit /b 1

@echo off
setlocal
cd /d "%~dp0"
if /i "%~1"=="check" goto check
start "GitInsight Backend" /D "%~dp0backend" cmd.exe /k npm.cmd run dev
start "GitInsight Frontend" /D "%~dp0frontend" cmd.exe /k npm.cmd run dev -- --host localhost --strictPort
echo Waiting for both servers. Keep the two server windows open.
:check
node -e "async function run(){for(let i=0;i<60;i++){try{for(const path of ['3001/api/health','8080/']){const r=await fetch('http://localhost:'+path,{signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error(r.status)}return}catch(e){if(process.argv[1]==='check'){console.error(e.message);process.exit(1)}await new Promise(done=>setTimeout(done,2000))}}process.exit(1)}run()" "%~1"
if errorlevel 1 goto failed
if /i "%~1"=="check" exit /b 0
start "" "http://localhost:8080/"
exit /b 0
:failed
if /i "%~1"=="check" exit /b 1
echo Could not reach both servers. Check the two server windows for errors.
pause
exit /b 1

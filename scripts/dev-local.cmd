@echo off
setlocal EnableExtensions

set "SCRIPT_DIR=%~dp0"
for %%I in ("%SCRIPT_DIR%..") do set "REPO_ROOT=%%~fI"
set "MODE=%~1"
if "%MODE%"=="" set "MODE=all"

rem Load .env from repo root (skip blank lines and # comments)
if exist "%REPO_ROOT%\.env" (
  for /f "usebackq eol=# tokens=1* delims==" %%A in ("%REPO_ROOT%\.env") do (
    if not "%%A"=="" set "%%A=%%B"
  )
)

rem Default to local low-resource mode (no Docker / Mongo / Postgres / Redis required)
if "%SPRING_PROFILES_ACTIVE%"=="" set "SPRING_PROFILES_ACTIVE=low"
if "%EDGAR4J_RESOURCE_MODE%"=="" set "EDGAR4J_RESOURCE_MODE=low"
if "%SERVER_PORT%"=="" set "SERVER_PORT=8080"
if "%EDGAR4J_DATA_PATH%"=="" set "EDGAR4J_DATA_PATH=./data"

if /i "%MODE%"=="help" goto :usage
if /i "%MODE%"=="-h" goto :usage
if /i "%MODE%"=="--help" goto :usage
if /i "%MODE%"=="test" goto :mode_test
if /i "%MODE%"=="backend" goto :mode_backend
if /i "%MODE%"=="frontend" goto :mode_frontend
if /i "%MODE%"=="all" goto :mode_all

echo Unknown mode: %MODE%
goto :usage

:mode_test
echo [edgar4j] Running quick local tests (no Docker)...
pushd "%REPO_ROOT%\frontend"
call npm.cmd run typecheck
if errorlevel 1 goto :fail_popd
if "%~2"=="" (
  call npm.cmd run test:run
) else (
  call npm.cmd exec -- vitest run %~2
)
if errorlevel 1 goto :fail_popd
popd
pushd "%REPO_ROOT%"
call mvnw.cmd -q -DskipTests compile
if errorlevel 1 goto :fail_popd
popd
echo [edgar4j] Quick local checks passed.
exit /b 0

:mode_backend
echo [edgar4j] Starting local backend (profile=%SPRING_PROFILES_ACTIVE%, port=%SERVER_PORT%, data=%EDGAR4J_DATA_PATH%)...
pushd "%REPO_ROOT%"
call mvnw.cmd -Dmaven.test.skip=true spring-boot:run -Dspring-boot.run.profiles=%SPRING_PROFILES_ACTIVE%
set "RC=%ERRORLEVEL%"
popd
exit /b %RC%

:mode_frontend
echo [edgar4j] Starting Vite frontend dev server (HMR) at http://localhost:5173 ...
pushd "%REPO_ROOT%\frontend"
call npm.cmd run dev
set "RC=%ERRORLEVEL%"
popd
exit /b %RC%

:mode_all
echo [edgar4j] Starting local backend + Vite frontend (no Docker)...
echo   Backend:  http://localhost:%SERVER_PORT% (profile=%SPRING_PROFILES_ACTIVE%, data=%EDGAR4J_DATA_PATH%)
echo   Frontend: http://localhost:5173 (live HMR reload)
start "edgar4j-backend-local" cmd /k "cd /d ""%REPO_ROOT%"" && call ""%~f0"" backend"
start "edgar4j-frontend-local" cmd /k "cd /d ""%REPO_ROOT%"" && call ""%~f0"" frontend"
exit /b 0

:fail_popd
popd
exit /b 1

:usage
echo Usage: scripts\dev-local.cmd [all^|frontend^|backend^|test [vitest-file]]
echo   all       Start local backend (low mode, :8080) + Vite HMR frontend (:5173) without Docker
echo   frontend  Start Vite HMR frontend (:5173) only (instant UI edits)
echo   backend   Start Spring Boot backend (:8080, low mode) only (loads .env)
echo   test      Run frontend typecheck + Vitest (optional single test path) + backend compile
exit /b 0

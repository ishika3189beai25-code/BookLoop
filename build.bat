@echo off
cd /d "%~dp0"
if not exist out mkdir out
dir /s /b backend\src\*.java > sources.txt
javac -encoding UTF-8 -d out @sources.txt
if %ERRORLEVEL% equ 0 (
    echo BUILD_SUCCESS
) else (
    echo BUILD_FAILED with code %ERRORLEVEL%
)

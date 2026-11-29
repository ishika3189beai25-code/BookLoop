@echo off
cd /d "%~dp0"
if not exist out mkdir out
dir /s /b backend\src\*.java > sources.txt
javac -encoding UTF-8 -d out @sources.txt || exit /b 1
java -Dfile.encoding=UTF-8 -cp "out;lib/*" bookloop.Main %*

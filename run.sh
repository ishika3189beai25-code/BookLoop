#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
mkdir -p out
find backend/src -name "*.java" > sources.txt
javac -encoding UTF-8 -d out @sources.txt
java -Dfile.encoding=UTF-8 -cp "out:lib/*" bookloop.Main "$@"

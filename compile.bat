@echo off
chcp 65001 > nul
javac -encoding UTF-8 -cp ".;postgresql-42.7.3.jar" Music.java
java -cp ".;postgresql-42.7.3.jar" Music
@echo off
set "PATH=C:\Program Files\Git\cmd;%PATH%"
cd /d "c:\Users\HP\Desktop\moses\EventWise"
git init
git add -A
git commit -m "Initial commit: EventWise Rwanda full-stack application"
git branch -M main
git remote add origin https://github.com/Mosey-manzi/EventWise_Rwanda.git
git push -u origin main

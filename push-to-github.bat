@echo off
set "PATH=C:\Program Files\Git\cmd;%PATH%"
cd /d "c:\Users\HP\Desktop\moses\EventWise"
git add -A
git commit -m "Add push script" --allow-empty
git pull origin main --rebase --allow-unrelated-histories --no-edit
git push -u origin main

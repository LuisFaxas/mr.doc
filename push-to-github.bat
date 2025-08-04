@echo off
echo ============================================
echo Pushing Mr.Doc to GitHub
echo ============================================
echo.

echo Adding GitHub remote...
git remote add origin https://github.com/LuisFaxas/mr.doc.git

echo.
echo Pushing to GitHub...
git push -u origin master

echo.
echo Done! Your code is now on GitHub.
echo Repository URL: https://github.com/LuisFaxas/mr.doc
pause
@echo off
echo ========================================
echo   InternMatch AI - Professional SaaS
echo ========================================
echo.
echo Starting backend server...
echo.
start cmd /k "python -m uvicorn main:app --reload --port 8000"
timeout /t 3 /nobreak >nul
echo.
echo Backend started on http://localhost:8000
echo.
echo Opening application...
echo.
start index-new.html
echo.
echo ========================================
echo   Application Launched Successfully!
echo ========================================
echo.
echo Backend: http://localhost:8000
echo API Docs: http://localhost:8000/docs
echo.
echo Press any key to exit...
pause >nul

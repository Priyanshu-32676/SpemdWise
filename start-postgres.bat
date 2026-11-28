@echo off
set LOGFILE=%~dp0start-postgres.log
echo Starting SpendWise PostgreSQL at %date% %time% > "%LOGFILE%"
echo =================================================== >> "%LOGFILE%"

echo [1/3] Checking and removing postmaster.pid... >> "%LOGFILE%"
if exist "C:\Program Files\PostgreSQL\18\data\postmaster.pid" (
    del /f /q "C:\Program Files\PostgreSQL\18\data\postmaster.pid" >> "%LOGFILE%" 2>&1
    echo Deleted postmaster.pid >> "%LOGFILE%"
) else (
    echo No postmaster.pid found >> "%LOGFILE%"
)

echo [2/3] Running net start postgresql-x64-18... >> "%LOGFILE%"
net start postgresql-x64-18 >> "%LOGFILE%" 2>&1
echo Net start exit code: %ERRORLEVEL% >> "%LOGFILE%"

echo [3/3] Checking service status via sc... >> "%LOGFILE%"
sc query postgresql-x64-18 >> "%LOGFILE%" 2>&1

echo [4/4] Testing psql connection on port 5433... >> "%LOGFILE%"
set PGPASSWORD=3012
"C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -p 5433 -c "CREATE DATABASE spendwise_dev;" >> "%LOGFILE%" 2>&1
echo Psql exit code: %ERRORLEVEL% >> "%LOGFILE%"

type "%LOGFILE%"
pause

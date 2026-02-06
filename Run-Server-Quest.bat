adb reverse tcp:8080 tcp:8000
start /wait python -m http.server
adb reverse --remove-all
pause
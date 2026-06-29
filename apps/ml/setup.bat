@echo off
echo Creating Python virtual environment in D:\projects\SmartTrack\apps\ml\venv ...
python -m venv venv
call venv\Scripts\activate
pip install -r requirements.txt
echo.
echo Setup complete. To start: python main.py

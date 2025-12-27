@echo off
REM setup.bat

echo 🚀 إنشاء مشروع Lingua App...

mkdir lingua-app
cd lingua-app

npm init -y

npm install react react-dom react-router-dom axios indexeddb workbox-window

mkdir public\icons
mkdir src\components\Layout
mkdir src\components\Auth
mkdir src\components\SpeechRecognition
mkdir src\components\Lessons
mkdir src\pages
mkdir src\contexts
mkdir src\services
mkdir src\utils
mkdir src\styles
mkdir src\hooks

echo ✅ المشروع جاهز!
echo 📁 يمكنك الآن نسخ الملفات إلى المجلدات المناسبة
pause
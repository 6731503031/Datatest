#!/bin/bash

# สคริปต์สำหรับติดตั้งและรันระบบ

echo "🚀 กำลังติดตั้งระบบประเมินสมรรถนะบุคลากร..."
echo ""

# ติดตั้ง Backend
echo "📦 กำลังติดตั้ง Backend..."
cd backend
npm install
echo "✅ ติดตั้ง Backend เสร็จสิ้น"
echo ""

# ติดตั้ง Frontend
echo "📦 กำลังติดตั้ง Frontend..."
cd ../frontend
npm install
echo "✅ ติดตั้ง Frontend เสร็จสิ้น"
echo ""

echo "✨ ติดตั้งเสร็จสมบูรณ์!"
echo ""
echo "📝 วิธีการรันระบบ:"
echo ""
echo "1. เปิด Terminal หนึ่ง และรันคำสั่ง:"
echo "   cd backend"
echo "   npm start"
echo ""
echo "2. เปิด Terminal อีกหนึ่ง และรันคำสั่ง:"
echo "   cd frontend"
echo "   npm start"
echo ""
echo "3. เข้าใช้งานที่ http://localhost:3000"
echo ""
echo "🔑 ข้อมูลเข้าสู่ระบบ Boss:"
echo "   User ID: boss"
echo "   Password: boss123"
echo ""
echo "Happy Coding! 🎉"

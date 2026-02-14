# 🚀 คู่มือเริ่มต้นใช้งานอย่างรวดเร็ว

## ระบบประเมินสมรรถนะบุคลากร

---

## 📋 ข้อกำหนดเบื้องต้น

ก่อนเริ่มใช้งาน ต้องติดตั้งซอฟต์แวร์ต่อไปนี้:

- **Node.js** (เวอร์ชัน 14 ขึ้นไป) - [ดาวน์โหลด](https://nodejs.org/)
- **npm** (มากับ Node.js)
- เว็บเบราว์เซอร์ทันสมัย (Chrome, Firefox, Safari, Edge)

ตรวจสอบการติดตั้ง:
```bash
node --version
npm --version
```

---

## 🎯 การติดตั้งระบบ

### วิธีที่ 1: ติดตั้งอัตโนมัติ (แนะนำ)

**สำหรับ Mac/Linux:**
```bash
chmod +x install.sh
./install.sh
```

**สำหรับ Windows:**
ดาวน์โหลด Git Bash จาก [git-scm.com](https://git-scm.com/) แล้วรันคำสั่งข้างบน

### วิธีที่ 2: ติดตั้งด้วยตนเอง

**1. ติดตั้ง Backend**
```bash
cd backend
npm install
```

**2. ติดตั้ง Frontend**
```bash
cd ../frontend
npm install
```

---

## ▶️ วิธีการรันระบบ

### ต้องเปิด 2 Terminal พร้อมกัน:

**Terminal 1 - Backend Server:**
```bash
cd backend
npm start
```
เซิร์ฟเวอร์จะรันที่ http://localhost:3001

**Terminal 2 - Frontend Application:**
```bash
cd frontend
npm start
```
แอปพลิเคชันจะเปิดที่ http://localhost:3000 อัตโนมัติ

---

## 🔑 การเข้าสู่ระบบ

### บัญชีผู้ดูแลระบบ (Boss)

```
รหัสผู้ใช้: boss
รหัสผ่าน: boss123
```

**Boss สามารถทำได้:**
- ✅ ดู Dashboard สรุปคะแนนทีม
- ✅ เพิ่มผู้ใช้ใหม่
- ✅ แก้ไขข้อมูลผู้ใช้
- ✅ ระงับ/เปิดใช้บัญชี
- ✅ ลบผู้ใช้

### บัญชีผู้ใช้ทั่วไป (User)

Boss จะเป็นผู้สร้างบัญชีให้ โดยระบุ:
- รหัสผู้ใช้
- รหัสผ่าน
- ชื่อ-นามสกุล
- ประสบการณ์ (ปี)

---

## 📊 คุณสมบัติของระบบ

### สำหรับผู้ใช้ (User)
1. **แบบประเมินสมรรถนะ 24 หัวข้อ**
   - Core Competency (5 ทักษะ)
   - Functional (4 หัวข้อ)
   - Specific (3 หัวข้อ)
   - Managerial Competency (4 หัวข้อ)

2. **ระบบคะแนน**
   - แต่ละหัวข้อให้คะแนน 0-5
   - แสดงส่วนต่างจากมาตรฐาน
     - 🟢 (+) = เหนือมาตรฐาน
     - 🔴 (-) = ต่ำกว่ามาตรฐาน
     - ⚪ (0) = ตรงมาตรฐาน

3. **ระดับตามประสบการณ์**
   - 0-1 ปี: Novice
   - 1-2 ปี: Beginner
   - 2-3 ปี: Competent
   - 3+ ปี: Charge Nurse

### สำหรับผู้ดูแล (Boss)
1. **Dashboard**
   - สรุปคะแนนทั้งทีม
   - เปรียบเทียบกับมาตรฐาน
   - ดูแยกตามหมวดหมู่

2. **จัดการผู้ใช้**
   - เพิ่ม/แก้ไข/ลบผู้ใช้
   - ระงับ/เปิดใช้งานบัญชี
   - รีเซ็ตรหัสผ่าน

---

## 🎨 ภาพหน้าจอตัวอย่าง

### หน้า Login
- ออกแบบด้วย Deep Ocean Theme
- ใช้งานง่าย รองรับภาษาไทย

### หน้า User Dashboard
- แบบประเมินแบบ Interactive
- อัพเดทคะแนนแบบ Real-time
- แสดงส่วนต่างจากมาตรฐานทันที

### หน้า Boss Dashboard
- ตารางสรุปข้อมูลครบถ้วน
- ระบบจัดการผู้ใช้แบบ Modal
- UI ทันสมัย Responsive

---

## 🔧 การแก้ปัญหาเบื้องต้น

### Backend ไม่สามารถรันได้
```bash
# ลบ node_modules และติดตั้งใหม่
cd backend
rm -rf node_modules
npm install
```

### Frontend ไม่สามารถรันได้
```bash
# ลบ node_modules และติดตั้งใหม่
cd frontend
rm -rf node_modules
npm install
```

### Port ถูกใช้งานอยู่แล้ว
- Backend (Port 3001): หยุดโปรแกรมที่ใช้ port นี้
- Frontend (Port 3000): เลือก port อื่นเมื่อถูกถาม

### ลืมรหัสผ่าน Boss
ลบฐานข้อมูลและรีสตาร์ท:
```bash
cd backend
rm competency.db
npm start
```
จะสร้างบัญชี boss ใหม่โดยอัตโนมัติ

---

## 📚 โครงสร้างโปรเจค

```
competency-system/
├── backend/                 # Backend API
│   ├── server.js           # Main server file
│   ├── package.json
│   └── competency.db       # SQLite database (สร้างอัตโนมัติ)
│
├── frontend/               # Frontend React App
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/     # React Components
│   │   │   ├── Login.js
│   │   │   ├── UserDashboard.js
│   │   │   ├── BossDashboard.js
│   │   │   ├── AddUserModal.js
│   │   │   └── EditUserModal.js
│   │   ├── utils/          # Utility Functions
│   │   │   ├── auth.js
│   │   │   └── api.js
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
│
├── README.md               # เอกสารโครงการ
├── QUICKSTART.md          # ไฟล์นี้
├── install.sh             # สคริปต์ติดตั้ง
└── .gitignore
```

---

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/login` - เข้าสู่ระบบ
- `GET /api/auth/me` - ข้อมูลผู้ใช้ปัจจุบัน

### User APIs
- `GET /api/user/scores` - ดูคะแนนของตนเอง
- `PUT /api/user/scores` - อัพเดทคะแนน
- `GET /api/standards` - ดูคะแนนมาตรฐาน

### Boss APIs
- `GET /api/boss/dashboard` - Dashboard ข้อมูลทีม
- `GET /api/boss/users` - รายชื่อผู้ใช้ทั้งหมด
- `POST /api/boss/users` - เพิ่มผู้ใช้ใหม่
- `PUT /api/boss/users/:userId` - แก้ไขข้อมูลผู้ใช้
- `DELETE /api/boss/users/:userId` - ลบผู้ใช้

---

## 💡 Tips การใช้งาน

### สำหรับ User
- บันทึกคะแนนบ่อยๆ เพื่อไม่สูญหายข้อมูล
- ตรวจสอบส่วนต่างจากมาตรฐานเพื่อพัฒนาตนเอง
- คะแนน 0-5: 0=ไม่มี, 1=พื้นฐาน, 3=ปานกลาง, 5=เชี่ยวชาญ

### สำหรับ Boss
- เพิ่มข้อมูลประสบการณ์ให้ถูกต้องเพื่อการเปรียบเทียบที่แม่นยำ
- ตรวจสอบคะแนนทีมเป็นประจำ
- ใช้ข้อมูลในการวางแผนพัฒนาบุคลากร

---

## 🚀 พร้อมใช้งานแล้ว!

หากมีปัญหาหรือคำถาม:
1. ตรวจสอบ Terminal ว่ามี error หรือไม่
2. ตรวจสอบว่า Backend และ Frontend รันอยู่
3. ตรวจสอบว่า Port 3000 และ 3001 ว่าง
4. ลองรีสตาร์ททั้งสองส่วน

**ขอให้ใช้งานระบบอย่างมีประสิทธิภาพ! 🎉**

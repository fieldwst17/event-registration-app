## Event Registration App

ระบบลงทะเบียนเข้างานที่รองรับทั้งผู้ใช้งานทั่วไปและ Back Office สำหรับผู้ดูแล

### Features

- ผู้ใช้งานลงทะเบียนด้วยชื่อ นามสกุล เบอร์โทร (เมื่อยังมีที่นั่งคงเหลือ)
- ผู้ใช้งานเห็นรายชื่อในรูปแบบตาราง พร้อม search และ sort
- ผู้ใช้งานเห็นจำนวนที่นั่งคงเหลือและจำนวนผู้ลงทะเบียนทั้งหมด
- ผู้ดูแลจัดการจำนวนที่นั่งรวม และกำหนดเลขที่นั่งรายคน โดยเข้าใช้งานผ่านหน้า `/admin`
- Back Office แสดงภาพรวมเพิ่มเติม: quick filters, recent registrations, occupancy trend

### Setup

1. ติดตั้ง dependencies

```bash
npm install
```

2. สร้างไฟล์ `.env.local` แล้วกำหนดค่า

```env
MONGODB_URI=your_mongodb_connection_string
MONGODB_DB_NAME=event-registration-app
```

3. รันระบบ

```bash
npm run dev
```

เปิด [http://localhost:3000](http://localhost:3000)

### Routes

- Admin Back Office: `/admin`

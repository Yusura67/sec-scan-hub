[English](README.md) | [ภาษาไทย](README.th.md)

# sec-scan-hub

Web Portal สำหรับสแกนและสรุปรายงานช่องโหว่เว็บแอปพลิเคชันภายในองค์กร (Self-hosted DAST) ขับเคลื่อนด้วย **OWASP ZAP** ออกแบบมาเพื่อให้ทีม IT, Developer และผู้บริหารในองค์กรไทยอ่านผลและนำไปแก้ไขได้เข้าใจง่าย

> [!IMPORTANT]
> **สำหรับใช้ทดสอบความปลอดภัยที่ได้รับอนุญาตเท่านั้น (For Authorized Security Testing Only)**  
> เครื่องมือนี้สร้างขึ้นเพื่อใช้ตรวจสอบเว็บแอปพลิเคชันและระบบภายในที่องค์กรเป็นเจ้าของ หรือได้รับอนุญาตเป็นลายลักษณ์อักษรแล้วเท่านั้น

---

## ที่มาและแนวคิด (Overview)

เครื่องมือสแกนช่องโหว่ (DAST) แบบ Open-Source ส่วนใหญ่ในปัจจุบันมักเป็นภาษาอังกฤษล้วนและมีหน้าตาตั้งค่าที่ซับซ้อน ทำให้ทีมพัฒนาหรือผู้ดูแลระบบในองค์กรไทยอ่านรายงานและนำไปแก้ไขต่อได้ยาก

**sec-scan-hub** จึงถูกออกแบบมาเพื่อเป็นหน้ากากควบคุมและระบบรายงานผลที่ต่อกับ **OWASP ZAP** (รันแบบเบื้องหลังในเครื่องหรือเซิร์ฟเวอร์ขององค์กรผ่าน API ภายใน) โดยเน้น 3 เรื่องหลัก:
- ใช้งานง่าย ตัดขั้นตอนการตั้งค่าที่ซับซ้อนออก
- สรุปผลช่องโหว่เป็น **ภาษาไทยผสมศัพท์เทคนิค** พร้อมแนวทางแก้ไขที่อ่านเข้าใจได้ทันที
- ควบคุมขอบเขตการสแกนด้วย **Target Allowlist** เพื่อความปลอดภัยขององค์กร

---

## สถาปัตยกรรมระบบ (High-Level Architecture)

```text
[ หน้าเว็บ (Frontend) ]  <--->  [ Backend API & Allowlist ]  <--->  [ OWASP ZAP (Daemon/API) ]
                                           |
                                           v
                                  [ ฐานข้อมูลและรายงาน ]
```

ระบบทั้งหมดรันแบบ **Self-hosted** ภายในเครื่องหรือเครือข่ายขององค์กรเอง ข้อมูลช่องโหว่และรายงานทั้งหมดจะไม่ถูกส่งออกไปยัง Cloud ภายนอก

---

## เริ่มต้นใช้งาน (Getting Started)

### สิ่งที่ต้องติดตั้งบนเครื่องที่รันระบบ
- **Docker Desktop** (ใช้รัน PostgreSQL 16 และ OWASP ZAP ให้อัตโนมัติ ไม่ต้องติดตั้งแยกเอง)
- **Node.js** (ใช้รัน Backend NestJS และ Frontend Next.js)

### ติดตั้งครั้งแรกหลัง Clone
```powershell
# 1. ดาวน์โหลดโค้ด
git clone https://github.com/Yusura67/sec-scan-hub.git
cd sec-scan-hub

# 2. สร้างไฟล์ .env จากแม่แบบ (แล้วเปิดแก้รหัสผ่าน/API Key ข้างใน)
copy .env.example .env

# 3. ติดตั้งไลบรารี
npm --prefix backend install
npm --prefix frontend install

# 4. เปิด PostgreSQL + OWASP ZAP ใน Docker และสร้างตาราง Database
npm run docker:up
cd backend
npx prisma migrate deploy
npx prisma generate
cd ..
```

### เปิดใช้งาน (ทุกครั้ง)
เปิด Terminal 2 หน้าต่างที่โฟลเดอร์หลักของโปรเจกต์:
```powershell
# หน้าต่างที่ 1 — Backend API (http://localhost:4000/api)
npm run dev:backend

# หน้าต่างที่ 2 — Frontend Dashboard (http://localhost:3000)
npm run dev:frontend
```

> [!TIP]
> หากต้องการทดสอบสแกนเว็บที่รันอยู่บนเครื่องตัวเองผ่าน OWASP ZAP ใน Docker ให้เพิ่มเป้าหมายเป็น `http://host.docker.internal:<port>` แทน `http://localhost:<port>`

---

## สถานะโปรเจกต์ (Project Status)

**กำลังพัฒนา (MVP Core พร้อมใช้งานเบื้องต้น)**
- เสร็จแล้ว: Target Allowlist (`targets` + กัน SSRF), OWASP ZAP API Client & แปลผลภาษาไทย (`zap`), ระบบสั่งสแกน & API รายงานแบบ Pagination (`scans`), และหน้า Dashboard (`frontend`)
- แผนถัดไป: ระบบยืนยันตัวตน & RBAC (`auth`) สำหรับใช้งานร่วมกันในองค์กร และปุ่ม Export รายงาน (CSV / HTML)

---

## เครดิตและสัญญาอนุญาต (Credits & License)

- ขับเคลื่อนด้วย [OWASP ZAP](https://www.zaproxy.org/) (Apache License 2.0)
- License: *อยู่ระหว่างกำหนด (เช่น MIT / Apache-2.0)*

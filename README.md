# Get INVOLVED! ม.3 — แบบฝึกหัดภาษาอังกฤษออนไลน์ (TWP)
### เวอร์ชัน v2.1.0 (2026-12-20) — Hardened Security & Modular Architecture

ระบบแบบฝึกหัดออนไลน์ระดับชั้นมัธยมศึกษาปีที่ 3 (Unit 5 - Unit 8, รวม 62 ข้อ) พร้อมระบบบัญชีนักเรียน, เกียรติบัตรอิเล็กทรอนิกส์ (E-Certificate) และ Teacher Dashboard เชื่อมต่อ Google Sheets (`TWP_GetInvolved_M3_Database`)

---

## โครงสร้างไฟล์ (Modular Profile A — Zero Build)

### ฝั่งเว็บแอป (อัปโหลดขึ้น GitHub Pages — อยู่ใน `deploy_github.zip`)
- `index.html` — หน้าหลัก (มี CSP, Sarabun + Source Code Pro, `?v=2.1.0`)
- `404.html`, `.nojekyll`, `version.json`, `students_roster_template.csv`
- `assets/twp-logo.png`, `assets/get-involved-logo.png`, `assets/xlsx.full.min.js`
- `assets/js/config.js` — ตั้งค่า, `escapeHtml()`, `callGasPost/Get()` (30s Timeout)
- `assets/js/units-data.js` — คลังข้อสอบ ม.3 Unit 5-8 (Part 1 ภาษาอังกฤษล้วน)
- `assets/js/exercise.js` — ระบบทำแบบฝึกหัด, ตรวจคะแนน, Offline Queue
- `assets/js/auth.js` — ระบบบัญชีนักเรียน (ยืนยันผ่าน GAS + `studentToken`)
- `assets/js/certificate.js` — ระบบวาดและดาวน์โหลด E-Certificate ม.3
- `assets/js/teacher.js` — ระบบครู (Server PIN Auth + Teacher Token + Excel Import)

### ฝั่ง Google Apps Script (วางใน Apps Script เท่านั้น — ห้ามอัปขึ้น GitHub)
- `gas/Code.gs` — Config, `setupAllSheets`, `doGet` (`pingHealth`), `doPost` Router
- `gas/AuthService.gs` — ระบบรหัสครู (`ScriptProperties` SHA-256 + Lockout) & บัญชีนักเรียน
- `gas/ScoreService.gs` — บันทึกคะแนน (`LockService` + Idempotency) & ส่งอีเมลเกียรติบัตร
- `gas/TeacherService.gs` — ดึงคะแนน/รายชื่อ/ประวัติ (ล็อกด้วย Teacher Token) & Batch Import

---

## ขั้นตอนอัปเดตระบบทีละขั้น (Checklist)

### ส่วนที่ 1: อัปเดต Google Apps Script (ทำก่อน)
1. เปิด Google Sheet `TWP_GetInvolved_M3_Database` → เมนู **ส่วนขยาย (Extensions) > Apps Script**
2. เปิดไฟล์ `Code.gs` เดิม → กด `Ctrl+A` ลบทั้งหมด → วางโค้ดจาก `gas/Code.gs`
3. กดปุ่ม **`+` (เพิ่มไฟล์) > สคริปต์ (Script)** สร้างอีก 3 ไฟล์ตามชื่อนี้ แล้ววางโค้ดให้ตรงกัน:
   - `AuthService` ← วางจาก `gas/AuthService.gs`
   - `ScoreService` ← วางจาก `gas/ScoreService.gs`
   - `TeacherService` ← วางจาก `gas/TeacherService.gs`
4. กด **บันทึก (Ctrl+S)**
5. กดปุ่ม **ทำให้ใช้งานได้ (Deploy) > จัดการการทำให้ใช้งานได้ (Manage deployments)**
   - คลิกไอคอน **ดินสอ (Edit)** ที่ Deployment เดิม *(URL จะไม่เปลี่ยน!)*
   - ตรง **เวอร์ชัน (Version)** เลือก **เวอร์ชันใหม่ (New version)**
   - กด **ทำให้ใช้งานได้ (Deploy)**
6. กลับไปที่หน้า Google Sheet กดรีเฟรช 1 ครั้ง → ไปที่เมนู **`🎓 ระบบ TWP ม.3 (v2.1)` > `🔑 ตั้งรหัสผ่านครู`** เพื่อตั้งรหัสผ่านใหม่ที่ปลอดภัย

### ส่วนที่ 2: อัปเดตหน้าเว็บ (ต้องวาง `index.html` + โฟลเดอร์ `assets/` ใหม่ด้วย)
1. แตกไฟล์ `deploy_github.zip` แล้วนำไฟล์ทั้งหมด (`index.html`, `version.json`, `404.html`, `.nojekyll`, `students_roster_template.csv`, และโฟลเดอร์ `assets/`) ไปวางแทนที่ของเดิมใน GitHub Repository (หรือโฟลเดอร์ที่เปิดใช้งาน)
2. กด Commit & Push ขึ้น GitHub Pages
3. เปิดหน้าเว็บ → กด `Ctrl+F5` รีเฟรช → ตรวจสอบมุมบนขึ้น **`v2.1.0 (2026-12-20)`** และแถบดำขึ้น **`พร้อมทำงาน (v2.1.0)`**

---

**บริษัท สำนักพิมพ์ ไทยวัฒนาพานิช จำกัด (TWP)** &copy; 2026

# ระบบแจ้งซ่อมคอมพิวเตอร์และอุปกรณ์ของวิทยาลัย

ใบงานที่ 2 วิชาการพัฒนาซอฟต์แวร์ด้วยเทคโนโลยี Back-End

ผู้จัดทำ ____________________ รหัสนักศึกษา ____________________ ชั้น ปวส.1

## วิธีรัน

ใช้ Node.js 22 ขึ้นไป เปิด Terminal ในโฟลเดอร์โปรเจกต์แล้วรัน

```sh
npm install
npm run dev
```

เปิด http://localhost:3000/api/v1/repair-requests เพื่อดูรายการตัวอย่าง ข้อมูลเก็บในหน่วยความจำและจะเริ่มใหม่เมื่อปิดเซิร์ฟเวอร์

## ตาราง Endpoint

ทุกเส้นทางขึ้นต้นด้วย `/api/v1`

| งาน | Method | Endpoint | HTTP |
|---|---|---|---|
| ดูรายการ กรองด้วย status และ roomId ได้ | GET | /repair-requests | 200 |
| ดูรายละเอียด | GET | /repair-requests/:id | 200, 404 |
| แจ้งซ่อม | POST | /repair-requests | 201, 400 |
| รับงานหรืออัปเดตสถานะ | PUT | /repair-requests/:id | 200, 400, 404 |
| ยกเลิกคำขอ | DELETE | /repair-requests/:id | 204, 404, 409 |

## ตัวอย่างแจ้งซ่อม

ส่ง JSON โดยตั้ง Content-Type เป็น application/json

```json
{
  "computerId": "LAB2-PC05",
  "roomId": "LAB2",
  "reporterId": "tch001",
  "symptom": "จอฟ้าแล้วรีสตาร์ทเอง"
}
```

ใช้ requestId จาก data ในผลตอบกลับเพื่อดู แก้ไข หรือลบคำขอ สถานะที่ใช้ได้คือ รอดำเนินการ, กำลังซ่อม, รออะไหล่ และ ซ่อมเสร็จ เมื่อกำหนด technicianId แล้ว การยกเลิกจะได้ 409

## ทดสอบ

เปิดเซิร์ฟเวอร์ไว้ นำเข้า [Repair API Collection](docs/postman/Repair-API.postman_collection.json) ใน Postman แล้วกด Run collection ให้ครบ 8 รายการตามลำดับ ดู [ผลการรันด้วย Newman](docs/postman/newman-results.png)

## แผนภาพ UML

- [Use Case Diagram](docs/uml/usecase-diagram.png)
- [Class Diagram](docs/uml/2usecase-diagram..png)

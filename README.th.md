# PST Washer Dryer Card

[English](README.md) | **ภาษาไทย**

![ตัวอย่าง PST Washer Dryer Card](dist/assets/card-preview.png)

การ์ด Home Assistant Lovelace สำหรับเครื่องซักผ้า เครื่องอบผ้า และเครื่องซักอบในเครื่องเดียว

**เวอร์ชัน:** 0.3.3

## ดีไซน์และไฟล์ประกอบ

การ์ดนี้ใช้ไฟล์ภาพจากโปรเจกต์ต้นทาง [phrz/lg-washer-dryer-card](https://github.com/phrz/lg-washer-dryer-card)
- ภาพพื้นหลังเครื่องใช้ไฟฟ้า (เครื่องซักฝาบน ฝาหน้า ซักอบ อบผ้า และมินิ)
- ไอคอนแสดงขั้นตอนการทำงาน ทั้งแบบปกติและแบบกำลังทำงาน
- ไอคอน Wi-Fi และล็อกประตู ทั้งแบบปกติและแบบเปิดใช้งาน
- ฟอนต์ตัวเลข 7-segment (WOFF)

สัญญาอนุญาต MIT ของต้นทางอยู่ในไฟล์ `UPSTREAM-MIT-LICENSE.txt` ส่วนข้อมูลที่มาและสัญญาอนุญาต SIL Open Font License ของฟอนต์อยู่ใน `dist/assets/fonts/`

ภาพหน้าจอด้านบนเจ้าของโปรเจกต์ PST เป็นผู้จัดทำ ใช้เป็นภาพตัวอย่างของ repository

## ความสามารถ

- เลือกแมป entity ได้อิสระ ใช้ได้กับ LG ThinQ, SmartThings, MQTT, template entity และ integration อื่น ๆ
- อ่าน state และ attribute จาก Home Assistant โดยตรง
- มี Visual Editor สำหรับเลือก entity และกำหนดค่าสถานะ
- มีเลย์เอาต์เครื่องซัก เครื่องอบ และเครื่องซักอบ
- เลือกภาพพื้นหลังที่มีให้ หรืออัปโหลดภาพเครื่องของคุณเอง
- กำหนดค่าที่ถือว่าเปิด Remote Start และล็อกประตูได้
- ให้ไอคอนล็อกติดขณะเครื่องกำลังทำงานได้
- อ่านเวลาที่เหลือจาก entity ที่เลือก หรือจาก attribute `remain_time`
- ฟอนต์ 7-segment รวมอยู่ในการ์ดแล้ว ไม่ต้องโหลดจากภายนอก
- กำหนดข้อความที่จะแสดงเมื่อเครื่องเป็น unavailable ได้
- ปรับขนาดฟอนต์บนจอได้ (50–200%)

## การเพิ่มการ์ด

```yaml
type: custom:pst-washer-dryer-card
title: Laundry
variant: washer
background: frontload_silver
entities:
  machine: sensor.washer
  run_state: sensor.washer_run_state
  remaining_time: sensor.washer_time_display
  remote_start: sensor.washer
  door_lock: binary_sensor.washer_door_lock
mapping:
  sensing: Detecting
  wash: Washing
  rinse: Rinsing
  spin: Spinning
  remote_start: "on"
  door_lock: "on"
options:
  lock_when_running: true
  show_details: false
  display_prefix: "18:88"
  unavailable_text: "----"
  font_size: 100
```

ใช้ Visual Editor เพื่อเลือก entity และกำหนดค่าสถานะ YAML ด้านบนเป็นเพียงตัวอย่าง ให้แทนด้วย entity ID ที่มีอยู่จริงใน Home Assistant ของคุณ

## ภาพพื้นหลังที่เลือกได้

`washer`, `washer_alt`, `washer_steel`, `frontload_steel`, `frontload_silver`, `combo`, `dryer`, `dryer_alt`, `dryer_steel`, `frontload_dryer`, `mini_washer`

## การทำงานของ entity และตัวเลือก

- `machine`: entity หลักของเครื่อง (ไม่บังคับ) ใช้อ่าน attribute `remain_time` เมื่อไม่ได้เลือก entity เวลาที่เหลือ
- `run_state`: entity ที่ค่าสถานะใช้ควบคุมไอคอนขั้นตอน ต้องใส่ข้อความสถานะใน mapping ให้ตรงกันทั้งคำ (ตัวพิมพ์เล็กใหญ่ไม่มีผล)
- `remaining_time`: entity เวลาที่เหลือ แสดงบนจอ 7-segment สีเขียว (ไม่บังคับ)
- `remote_start`: เลือก entity และกำหนดค่าที่ถือว่าเปิดใช้งาน เช่น `on`, `true` หรือ `remote_start`
- `door_lock`: เลือก entity และกำหนดค่าที่ถือว่าล็อกอยู่ เช่น `on`, `locked` หรือ `true`
- หนึ่งขั้นตอนมีหลายสถานะได้ โดยเขียนเป็น list ใน `mapping` เช่น `dry: [heating_1, heating_2]`
- สถานะที่การ์ดถือว่าเครื่องว่าง: `off`, `idle`, `standby`, `complete`, `completed`, `finished`, `unknown`, `unavailable`, `-`, `—` ค่าอื่นนอกจากนี้ถือว่าเครื่องกำลังทำงาน
- `unavailable_text`: ข้อความที่แสดงเมื่อ `run_state` (หรือ `machine` ถ้าไม่ได้เลือก run state) เป็น `unavailable`, `unknown` หรือไม่พบ entity ฟอนต์ 7-segment ไม่มีตัวอักษรไทยและจีน
- `font_size`: ขนาดตัวเลขบนจอเป็นเปอร์เซ็นต์ ปรับตามความกว้างของการ์ด สำหรับเลย์เอาต์ซักอบไม่ควรเกิน 100
- `lock_when_running`: ให้ไอคอนล็อกติดเมื่อเครื่องกำลังทำงาน
- การ์ดอ่านได้เฉพาะ state และ attribute ที่ integration ส่งมา ไม่สามารถคาดเดาข้อมูลที่ไม่มีใน Home Assistant

## การอัปโหลดภาพเอง

ภาพที่เลือกจะถูกเก็บเป็น data URL ในการตั้งค่าการ์ด ไม่ได้อัปโหลดไปที่ Media ของ Home Assistant รองรับ PNG, JPEG และ WebP ขนาดไม่เกิน 1.5 MB ภาพจะวางทับบริเวณตัวเครื่องของพื้นหลังที่เลือก

## เครดิตและสัญญาอนุญาต

ดู `ASSET-CREDITS.md`, `UPSTREAM-MIT-LICENSE.txt` และ `dist/assets/fonts/OFL-1.1.txt`

## ประวัติการเปลี่ยนแปลง

### v0.3.3
- เพิ่มตัวเลือก `unavailable_text` และ `font_size`
- นำช่องเลือก entity สำหรับข้อความสำรองบนจอออก

### v0.3.2
- ลบไฟล์ JavaScript ที่ซ้ำอยู่ที่ root เพื่อให้ HACS ติดตั้งตัวการ์ดและไฟล์ประกอบจาก `dist/`
- แก้ฟอนต์ 7-segment ไม่โหลด และตัวเลขไม่ซ้อนทับบนเงาตัวเลข
- แก้ Visual Editor วาดฟอร์มใหม่ทุกครั้งที่ state เปลี่ยน

สำหรับ HACS Dashboard repository ให้เก็บไฟล์ JavaScript และไฟล์ประกอบไว้ด้วยกันใน `dist/` และอย่าใส่สำเนาไฟล์ JavaScript ไว้ที่ root ของ repository

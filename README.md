# Installment Tracker

เว็บแอปพลิเคชันสำหรับติดตามยอดผ่อนชำระรายเดือน / Monthly Installment Tracker Web Application

## Features

- 📅 **ปฎิทินแสดงเดือนที่เหลือ** - แสดงทุกเดือนพร้อมจำนวนรายการผ่อนชำระและยอดรวม
- ➕ **เพิ่มข้อมูลผ่อนชำระ** - เพิ่มรายการใหม่ด้วยฟอร์มที่ใช้งานง่าย
- 📊 **สรุปยอดจ่ายรายเดือน** - แสดงยอดรวมที่ต้องจ่ายในแต่ละเดือน
- 💾 **บันทึกข้อมูลอัตโนมัติ** - ใช้ localStorage เพื่อเก็บข้อมูลในเบราว์เซอร์
- 📱 **Responsive Design** - รองรับทั้งมือถือและเดสก์ท็อป

## Technology Stack

- **React** + **TypeScript** - Frontend framework
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **localStorage** - Data persistence

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Usage

1. กดปุ่ม "+" เพื่อเพิ่มข้อมูลผ่อนชำระใหม่
2. กรอกข้อมูล:
   - ยอดทั้งหมด (บาท)
   - อัตราดอกเบี้ย (%)
   - จำนวนเดือน
   - วันที่เริ่มผ่อน
   - วันที่จ่ายของแต่ละเดือน (1-31)
3. ดูสรุปยอดจ่ายในเดือนปัจจุบันที่ด้านบน
4. ดูปฎิทินแสดงเดือนต่างๆ และคลิกเพื่อดูรายละเอียด
5. ดูรายการทั้งหมดที่ด้านล่าง

## Project Structure

```
src/
├── components/       # React components
│   ├── Calendar.tsx
│   ├── InstallmentForm.tsx
│   ├── MonthlySummary.tsx
│   └── InstallmentCard.tsx
├── hooks/           # Custom React hooks
│   └── useInstallments.ts
├── types/           # TypeScript types
│   └── installment.ts
├── utils/           # Utility functions
│   ├── calculations.ts
│   └── dateUtils.ts
└── App.tsx          # Main app component
```

## License

MIT

export type Category = 
  | 'ท่องเที่ยว'
  | 'เกม'
  | 'เครื่องใช้ไฟฟ้า'
  | 'อาหาร'
  | 'ประกัน'
  | 'ของใช้ในบ้าน'
  | 'อื่นๆ';

export interface Installment {
  id: string;
  name: string;               // ชื่อยอดชำระ
  totalAmount: number;        // ยอดทั้งหมด
  interestRate: number;        // อัตราดอกเบี้ย (%)
  months: number;              // จำนวนเดือนที่ผ่อน
  startDate: string;           // วันที่เริ่มผ่อน (YYYY-MM-DD)
  paymentDay: number;          // วันที่จ่ายของแต่ละเดือน (1-31)
  remainingMonths: number;     // จำนวนเดือนที่เหลือ
  monthlyPayment: number;      // ยอดผ่อนรายเดือน
  category: Category;          // ประเภทค่าใช้จ่าย
}

export interface InstallmentFormData {
  name: string;               // ชื่อยอดชำระ
  totalAmount: number;
  monthlyPayment?: number;  // ยอดรายเดือน (ถ้ากรอกแบบรายเดือน)
  interestRate: number;
  months: number;
  startDate: string;
  paymentDay: number;
  inputMode?: 'total' | 'monthly';  // โหมดการกรอกข้อมูล
  category: Category;          // ประเภทค่าใช้จ่าย
}

export const CATEGORIES: Category[] = [
  'ท่องเที่ยว',
  'เกม',
  'เครื่องใช้ไฟฟ้า',
  'อาหาร',
  'ประกัน',
  'ของใช้ในบ้าน',
  'อื่นๆ',
];

// Planned Installment สำหรับวางแผนยอดผ่อนชำระ
export interface PlannedInstallment {
  id: string;
  name: string;               // ชื่อยอดชำระ
  totalAmount: number;        // ยอดทั้งหมด
  interestRate: number;        // อัตราดอกเบี้ย (%)
  minMonths: number;          // จำนวนเดือนขั้นต่ำ
  maxMonths: number;          // จำนวนเดือนสูงสุด
  category: Category;          // ประเภทค่าใช้จ่าย
  isActive: boolean;          // เปิด/ปิดการแสดงผล
}

export interface PlannedInstallmentFormData {
  name: string;
  totalAmount: number;
  interestRate: number;
  minMonths: number;
  maxMonths: number;
  category: Category;
}


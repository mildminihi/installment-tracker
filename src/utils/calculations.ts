import type { Installment } from '../types/installment';

/**
 * คำนวณยอดผ่อนรายเดือนจากยอดทั้งหมด
 * สูตร: monthlyPayment = (totalAmount * (1 + interestRate/100)) / months
 */
export function calculateMonthlyPayment(
  totalAmount: number,
  interestRate: number,
  months: number
): number {
  const totalWithInterest = totalAmount * (1 + interestRate / 100);
  return totalWithInterest / months;
}

/**
 * คำนวณยอดทั้งหมดจากยอดรายเดือน
 * สูตร: totalAmount = (monthlyPayment * months) / (1 + interestRate/100)
 */
export function calculateTotalAmount(
  monthlyPayment: number,
  interestRate: number,
  months: number
): number {
  const totalWithInterest = monthlyPayment * months;
  return totalWithInterest / (1 + interestRate / 100);
}

/**
 * คำนวณจำนวนเดือนที่เหลือ
 */
export function calculateRemainingMonths(
  startDate: string,
  totalMonths: number
): number {
  const start = new Date(startDate);
  const now = new Date();
  
  // คำนวณวันที่สิ้นสุดการผ่อน
  const endDate = new Date(start);
  endDate.setMonth(endDate.getMonth() + totalMonths);
  
  // ถ้ายังไม่ถึงวันที่สิ้นสุด
  if (now < endDate) {
    // คำนวณจำนวนเดือนที่ผ่านไปแล้ว
    const monthsPassed = 
      (now.getFullYear() - start.getFullYear()) * 12 +
      (now.getMonth() - start.getMonth());
    
    // ถ้าวันที่ปัจจุบันยังไม่ถึงวันจ่ายของเดือนนี้ อาจจะยังไม่นับเดือนนี้
    const remaining = totalMonths - monthsPassed;
    return Math.max(0, remaining);
  }
  
  return 0;
}

/**
 * คำนวณยอดรวมที่ต้องจ่ายในเดือนที่กำหนด
 */
export function getMonthlyTotal(
  installments: Installment[],
  year: number,
  month: number
): number {
  return installments
    .filter(inst => {
      // ตรวจสอบว่ารายการนี้ยังมีเดือนที่เหลืออยู่หรือไม่
      if (inst.remainingMonths <= 0) return false;
      
      // ตรวจสอบว่าวันที่จ่ายอยู่ในเดือนที่ต้องการหรือไม่
      const start = new Date(inst.startDate);
      const targetDate = new Date(year, month - 1, inst.paymentDay);
      
      // ถ้าวันที่เริ่มยังไม่ถึงเดือนเป้าหมาย ให้ข้าม
      if (start > targetDate) return false;
      
      // คำนวณว่าควรจ่ายในเดือนนี้หรือไม่
      const monthsSinceStart = 
        (targetDate.getFullYear() - start.getFullYear()) * 12 +
        (targetDate.getMonth() - start.getMonth());
      
      return monthsSinceStart >= 0 && monthsSinceStart < inst.months;
    })
    .reduce((sum, inst) => sum + inst.monthlyPayment, 0);
}

/**
 * ตรวจสอบว่ารายการผ่อนชำระควรจ่ายในเดือนที่กำหนดหรือไม่
 */
export function shouldPayInMonth(
  installment: Installment,
  year: number,
  month: number
): boolean {
  if (installment.remainingMonths <= 0) return false;
  
  const start = new Date(installment.startDate);
  const targetMonth = new Date(year, month - 1, 1);
  const startMonth = new Date(start.getFullYear(), start.getMonth(), 1);
  
  // ถ้าเดือนเป้าหมายก่อนเดือนเริ่มต้น ให้ return false
  if (targetMonth < startMonth) return false;
  
  // คำนวณจำนวนเดือนนับจากเดือนเริ่มต้น (0-based)
  const monthsSinceStart = 
    (targetMonth.getFullYear() - startMonth.getFullYear()) * 12 +
    (targetMonth.getMonth() - startMonth.getMonth());
  
  // ตรวจสอบว่าเดือนนี้อยู่ในช่วงเวลาผ่อนชำระหรือไม่
  return monthsSinceStart >= 0 && monthsSinceStart < installment.months;
}


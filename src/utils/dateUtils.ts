/**
 * ฟังก์ชันจัดการวันที่
 */

/**
 * แปลงวันที่เป็นรูปแบบ YYYY-MM-DD
 */
export function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * แปลง YYYY-MM-DD เป็น Date object
 */
export function parseDate(dateString: string): Date {
  return new Date(dateString);
}

/**
 * ดึงเดือนและปีจาก Date
 */
export function getMonthYear(date: Date): { year: number; month: number } {
  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
  };
}

/**
 * สร้าง array ของเดือนทั้งหมด (อดีต, ปัจจุบัน, อนาคต)
 */
export function generateMonths(
  pastMonths: number = 6,
  futureMonths: number = 12
): Array<{ year: number; month: number; label: string }> {
  const months: Array<{ year: number; month: number; label: string }> = [];
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  // เดือนอดีต
  for (let i = pastMonths; i > 0; i--) {
    const date = new Date(currentYear, currentMonth - 1 - i, 1);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    months.push({
      year,
      month,
      label: `${year}-${String(month).padStart(2, '0')}`,
    });
  }

  // เดือนปัจจุบันและอนาคต
  for (let i = 0; i <= futureMonths; i++) {
    const date = new Date(currentYear, currentMonth - 1 + i, 1);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    months.push({
      year,
      month,
      label: `${year}-${String(month).padStart(2, '0')}`,
    });
  }

  return months;
}

/**
 * ได้ชื่อเดือน (ภาษาไทย)
 */
export function getThaiMonthName(month: number): string {
  const months = [
    'มกราคม',
    'กุมภาพันธ์',
    'มีนาคม',
    'เมษายน',
    'พฤษภาคม',
    'มิถุนายน',
    'กรกฎาคม',
    'สิงหาคม',
    'กันยายน',
    'ตุลาคม',
    'พฤศจิกายน',
    'ธันวาคม',
  ];
  return months[month - 1] || '';
}

/**
 * ได้ชื่อเดือน (ภาษาอังกฤษ)
 */
export function getEnglishMonthName(month: number): string {
  const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  return months[month - 1] || '';
}

/**
 * ตรวจสอบว่าเป็นเดือนปัจจุบันหรือไม่
 */
export function isCurrentMonth(year: number, month: number): boolean {
  const now = new Date();
  return now.getFullYear() === year && now.getMonth() + 1 === month;
}

/**
 * ตรวจสอบว่าเป็นเดือนในอดีตหรือไม่
 */
export function isPastMonth(year: number, month: number): boolean {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  
  if (year < currentYear) return true;
  if (year === currentYear && month < currentMonth) return true;
  return false;
}



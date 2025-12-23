import type { Installment } from '../types/installment';
import { getMonthlyTotal } from '../utils/calculations';
import { getThaiMonthName, getEnglishMonthName, generateMonths } from '../utils/dateUtils';

interface InstallmentSummaryProps {
  installments: Installment[];
}

export function InstallmentSummary({ installments }: InstallmentSummaryProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // คำนวณเดือนที่ยอดผ่อนชำระทั้งหมดจะหมด
  const getLastPaymentMonth = (): { year: number; month: number } | null => {
    if (installments.length === 0) return null;

    let latestEndDate: Date | null = null;

    installments.forEach(inst => {
      if (inst.remainingMonths > 0) {
        const start = new Date(inst.startDate);
        const endDate = new Date(start);
        endDate.setMonth(endDate.getMonth() + inst.months);

        if (latestEndDate === null || endDate > latestEndDate) {
          latestEndDate = endDate;
        }
      }
    });

    if (latestEndDate === null) {
      return null;
    }

    const finalDate: Date = latestEndDate;
    return {
      year: finalDate.getFullYear(),
      month: finalDate.getMonth() + 1,
    };
  };

  // หาเดือนที่มียอดต่อเดือนสูงที่สุด
  const getHighestMonthlyPayment = (): { year: number; month: number; amount: number } | null => {
    if (installments.length === 0) return null;

    const months = generateMonths(0, 24); // ดู 24 เดือนข้างหน้า
    let maxAmount = 0;
    let maxMonth: { year: number; month: number } | null = null;

    months.forEach(({ year, month }) => {
      const total = getMonthlyTotal(installments, year, month);
      if (total > maxAmount) {
        maxAmount = total;
        maxMonth = { year, month };
      }
    });

    if (maxMonth === null || maxAmount === 0) {
      return null;
    }

    const finalMonth: { year: number; month: number } = maxMonth;
    return {
      year: finalMonth.year,
      month: finalMonth.month,
      amount: maxAmount,
    };
  };

  const lastPaymentMonth = getLastPaymentMonth();
  const highestMonth = getHighestMonthlyPayment();

  if (!lastPaymentMonth && !highestMonth) {
    return null;
  }

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-2xl border-2 border-indigo-200 shadow-xl">
      <h3 className="text-2xl font-bold mb-4 text-gray-800">สรุปข้อมูลการผ่อนชำระ</h3>
      
      <div className="space-y-4">
        {lastPaymentMonth && (
          <div className="bg-white/80 backdrop-blur-sm p-4 rounded-xl border-2 border-indigo-200 shadow-md">
            <div className="flex items-start gap-3">
              <div className="text-3xl">📅</div>
              <div className="flex-1">
                <p className="text-sm text-gray-600 mb-1 font-medium">ยอดผ่อนชำระทั้งหมดของคุณจะหมดใน</p>
                <p className="text-xl font-extrabold text-indigo-600">
                  {getThaiMonthName(lastPaymentMonth.month)} {lastPaymentMonth.year}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  {getEnglishMonthName(lastPaymentMonth.month)} {lastPaymentMonth.year}
                </p>
              </div>
            </div>
          </div>
        )}

        {highestMonth && (
          <div className="bg-white/80 backdrop-blur-sm p-4 rounded-xl border-2 border-purple-200 shadow-md">
            <div className="flex items-start gap-3">
              <div className="text-3xl">💰</div>
              <div className="flex-1">
                <p className="text-sm text-gray-600 mb-1 font-medium">ยอดต่อเดือนสูงที่สุดของคุณอยู่ใน</p>
                <p className="text-xl font-extrabold text-purple-600">
                  {getThaiMonthName(highestMonth.month)} {highestMonth.year}
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  {getEnglishMonthName(highestMonth.month)} {highestMonth.year}
                </p>
                <p className="text-lg font-bold text-purple-700 mt-2">
                  {formatCurrency(highestMonth.amount)}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


import type { Installment } from '../types/installment';
import { getMonthlyTotal, shouldPayInMonth } from '../utils/calculations';
import { getThaiMonthName, getEnglishMonthName, isCurrentMonth } from '../utils/dateUtils';

interface MonthlySummaryProps {
  installments: Installment[];
  year: number;
  month: number;
}

export function MonthlySummary({ installments, year, month }: MonthlySummaryProps) {
  const total = getMonthlyTotal(installments, year, month);
  const monthInstallments = installments.filter(inst =>
    shouldPayInMonth(inst, year, month)
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const isCurrent = isCurrentMonth(year, month);

  return (
    <div className={`p-6 rounded-2xl border-2 shadow-xl backdrop-blur-sm ${isCurrent ? 'bg-gradient-to-br from-blue-50 to-indigo-100 border-blue-400 shadow-blue-200/50' : 'bg-white/80 border-gray-200'}`}>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-gray-800">
          {getThaiMonthName(month)} {year} / {getEnglishMonthName(month)} {year}
        </h3>
        {isCurrent && (
          <span className="text-xs font-semibold bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-3 py-1.5 rounded-full shadow-md">
            เดือนปัจจุบัน
          </span>
        )}
      </div>

      <div className="mb-4">
        <div className="text-4xl font-extrabold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
          {formatCurrency(total)}
        </div>
        <div className="text-sm text-gray-600 font-medium">
          รวม {monthInstallments.length} รายการ
        </div>
      </div>

      {monthInstallments.length > 0 && (
        <div className="mt-4 pt-4 border-t-2 border-gray-300/50">
          <div className="text-sm font-bold mb-3 text-gray-700">รายละเอียด:</div>
          <div className="space-y-2">
            {monthInstallments.map(inst => (
              <div
                key={inst.id}
                className="flex justify-between text-sm bg-white/80 backdrop-blur-sm p-3 rounded-xl shadow-sm border border-gray-200/50"
              >
                <span className="text-gray-700">
                  {formatCurrency(inst.totalAmount)} ({inst.interestRate}%)
                </span>
                <span className="font-bold text-gray-800">
                  {formatCurrency(inst.monthlyPayment)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {monthInstallments.length === 0 && (
        <div className="text-sm text-gray-500 italic bg-white/50 p-3 rounded-xl">
          ไม่มีรายการผ่อนชำระในเดือนนี้
        </div>
      )}
    </div>
  );
}



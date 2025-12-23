import { useState } from 'react';
import type { PlannedInstallment } from '../types/installment';
import { calculateMonthlyPayment } from '../utils/calculations';

interface PlannedInstallmentCardProps {
  planned: PlannedInstallment;
  onDelete: (id: string) => void;
  onToggleActive: (id: string) => void;
  onUpdateMonths?: (id: string, months: number) => void;
}

export function PlannedInstallmentCard({
  planned,
  onDelete,
  onToggleActive,
  onUpdateMonths,
}: PlannedInstallmentCardProps) {
  const [months, setMonths] = useState(planned.minMonths);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const monthlyPayment = calculateMonthlyPayment(
    planned.totalAmount,
    planned.interestRate,
    months
  );

  const handleMonthsChange = (newMonths: number) => {
    setMonths(newMonths);
    if (onUpdateMonths) {
      onUpdateMonths(planned.id, newMonths);
    }
  };

  return (
    <div className={`p-5 rounded-2xl border-2 shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200 ${planned.isActive ? 'bg-gradient-to-br from-purple-50 to-pink-100 border-purple-300' : 'bg-gradient-to-br from-gray-100 to-gray-200 border-gray-300 opacity-60'}`}>
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-bold bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1.5 rounded-full shadow-md">
              แผนการผ่อน
            </span>
            <span className="text-xs font-semibold bg-blue-500 text-white px-3 py-1.5 rounded-full shadow-md">
              {planned.category}
            </span>
          </div>
          <h3 className="font-bold text-xl mb-2 text-gray-800">
            {planned.name}
          </h3>
          <p className="text-lg font-bold text-gray-800 mb-1">
            {formatCurrency(planned.totalAmount)}
          </p>
          <p className="text-sm text-gray-600">
            ดอกเบี้ย {planned.interestRate}%
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onToggleActive(planned.id)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg shadow-md transition-all ${
              planned.isActive
                ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:from-green-600 hover:to-emerald-600'
                : 'bg-gray-400 text-white hover:bg-gray-500'
            }`}
            title={planned.isActive ? 'ปิดการแสดงผล' : 'เปิดการแสดงผล'}
          >
            {planned.isActive ? 'เปิด' : 'ปิด'}
          </button>
          <button
            onClick={() => onDelete(planned.id)}
            className="text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full p-1.5 text-xl font-bold transition-all duration-200"
            aria-label="Delete"
          >
            ×
          </button>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t-2 border-gray-300/50">
        <div className="mb-4">
          <label className="block text-sm font-bold mb-3 text-gray-700">
            จำนวนเดือน: <span className="font-extrabold text-purple-600 text-lg">{months} เดือน</span>
          </label>
          <input
            type="range"
            min={planned.minMonths}
            max={planned.maxMonths}
            value={months}
            onChange={e => handleMonthsChange(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-500"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1 font-medium">
            <span>{planned.minMonths} เดือน</span>
            <span>{planned.maxMonths} เดือน</span>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-sm p-4 rounded-xl border-2 border-purple-200 shadow-md">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-bold text-gray-700">ยอดผ่อนรายเดือน:</span>
            <span className="text-xl font-extrabold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              {formatCurrency(monthlyPayment)}
            </span>
          </div>
          <div className="text-xs text-gray-600 font-medium">
            รวมทั้งหมด: {formatCurrency(monthlyPayment * months)}
          </div>
        </div>
      </div>
    </div>
  );
}


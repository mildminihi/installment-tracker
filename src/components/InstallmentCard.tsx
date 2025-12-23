import type { Installment } from '../types/installment';

interface InstallmentCardProps {
  installment: Installment;
  onDelete: (id: string) => void;
}

export function InstallmentCard({ installment, onDelete }: InstallmentCardProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusColor = () => {
    if (installment.remainingMonths <= 0) return 'bg-gradient-to-br from-gray-100 to-gray-200 border-gray-300';
    if (installment.remainingMonths <= 3) return 'bg-gradient-to-br from-green-50 to-emerald-100 border-green-300';
    if (installment.remainingMonths <= 6) return 'bg-gradient-to-br from-yellow-50 to-amber-100 border-yellow-300';
    return 'bg-gradient-to-br from-red-50 to-rose-100 border-red-300';
  };

  return (
    <div className={`p-5 rounded-2xl border-2 shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200 ${getStatusColor()}`}>
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className="font-bold text-xl mb-2 text-gray-800">
            {installment.name || 'ไม่มีชื่อ'}
          </h3>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs font-semibold bg-blue-500 text-white px-3 py-1.5 rounded-full shadow-md">
              {installment.category}
            </span>
          </div>
          <p className="text-lg font-bold text-gray-800 mb-1">
            {formatCurrency(installment.totalAmount)}
          </p>
          <p className="text-sm text-gray-600">
            ดอกเบี้ย {installment.interestRate}% | {installment.months} เดือน
          </p>
        </div>
        <button
          onClick={() => onDelete(installment.id)}
          className="text-red-500 hover:text-red-700 hover:bg-red-50 rounded-full p-1.5 text-xl font-bold transition-all duration-200"
          aria-label="Delete"
        >
          ×
        </button>
      </div>
      <div className="mt-4 pt-4 border-t-2 border-gray-300/50">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-gray-600">ยอดผ่อนรายเดือน:</span>
          <span className="font-bold text-gray-800">
            {formatCurrency(installment.monthlyPayment)}
          </span>
        </div>
        <div className="flex justify-between text-sm mb-2">
          <span className="text-gray-600">เหลืออีก:</span>
          <span className="font-bold text-gray-800">
            {installment.remainingMonths} เดือน
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">วันที่จ่าย:</span>
          <span className="font-bold text-gray-800">วันที่ {installment.paymentDay}</span>
        </div>
      </div>
    </div>
  );
}



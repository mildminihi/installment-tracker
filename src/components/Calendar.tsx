import { useState, useRef, useEffect } from 'react';
import type { Installment, PlannedInstallment } from '../types/installment';
import { generateMonths, getThaiMonthName, getEnglishMonthName, isCurrentMonth, isPastMonth, getMonthYear } from '../utils/dateUtils';
import { shouldPayInMonth, calculateMonthlyPayment } from '../utils/calculations';
import { MonthlySummary } from './MonthlySummary';

interface CalendarProps {
  installments: Installment[];
  plannedInstallments?: PlannedInstallment[];
}

export function Calendar({ installments, plannedInstallments = [] }: CalendarProps) {
  const [selectedMonth, setSelectedMonth] = useState<{
    year: number;
    month: number;
  } | null>(null);
  const [selectedPlanned, setSelectedPlanned] = useState<{
    planned: PlannedInstallment;
    year: number;
    month: number;
    months: number;
  } | null>(null);
  
  // สำหรับ mobile: เดือนที่กำลังแสดง
  const now = new Date();
  const currentMonthYear = getMonthYear(now);
  const [mobileDisplayMonth, setMobileDisplayMonth] = useState<{
    year: number;
    month: number;
  }>(currentMonthYear);
  
  // สำหรับ swipe gesture
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const months = generateMonths(6, 12);
  
  // สร้างรายการเดือน/ปีสำหรับ dropdown
  const allMonthsOptions = generateMonths(0, 24);

  const getMonthInstallments = (year: number, month: number) => {
    return installments.filter(inst => shouldPayInMonth(inst, year, month));
  };

  const isInPlannedRange = (year: number, month: number) => {
    if (!selectedPlanned) return false;
    const { year: startYear, month: startMonth, months: plannedMonths } = selectedPlanned;
    const start = new Date(startYear, startMonth - 1, 1);
    const end = new Date(startYear, startMonth - 1 + plannedMonths, 1);
    const current = new Date(year, month - 1, 1);
    return current >= start && current < end;
  };

  const getStatusColor = (year: number, month: number) => {
    const monthInsts = getMonthInstallments(year, month);
    const count = monthInsts.length;

    // ถ้าอยู่ในช่วง planned installment ให้ใช้สีม่วง
    if (isInPlannedRange(year, month)) {
      return 'bg-gradient-to-br from-purple-200 to-pink-200 border-purple-400 shadow-md';
    }

    if (isPastMonth(year, month)) {
      return 'bg-gradient-to-br from-gray-100 to-gray-200 border-gray-300';
    }

    if (isCurrentMonth(year, month)) {
      return 'bg-gradient-to-br from-blue-100 to-indigo-100 border-blue-400 shadow-lg';
    }

    if (count === 0) {
      return 'bg-white/80 backdrop-blur-sm border-gray-200';
    }

    if (count <= 2) {
      return 'bg-gradient-to-br from-green-50 to-emerald-100 border-green-300';
    }

    if (count <= 4) {
      return 'bg-gradient-to-br from-yellow-50 to-amber-100 border-yellow-300';
    }

    return 'bg-gradient-to-br from-red-50 to-rose-100 border-red-300';
  };

  // ฟังก์ชันสำหรับเปลี่ยนเดือนใน mobile
  const navigateMonth = (direction: 'prev' | 'next') => {
    setMobileDisplayMonth(prev => {
      const newDate = new Date(prev.year, prev.month - 1, 1);
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1);
      } else {
        newDate.setMonth(newDate.getMonth() + 1);
      }
      const newMonthYear = {
        year: newDate.getFullYear(),
        month: newDate.getMonth() + 1,
      };
      // เมื่อเปลี่ยนเดือนด้วยปุ่มลูกศร ให้เลือกเดือนนั้นทันที
      setSelectedMonth(newMonthYear);
      return newMonthYear;
    });
  };

  // Swipe handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    
    const distance = touchStartX.current - touchEndX.current;
    const minSwipeDistance = 50;

    if (distance > minSwipeDistance) {
      // Swipe left - next month
      navigateMonth('next');
    } else if (distance < -minSwipeDistance) {
      // Swipe right - prev month
      navigateMonth('prev');
    }

    touchStartX.current = null;
    touchEndX.current = null;
  };

  // เมื่อ mobileDisplayMonth เปลี่ยน ให้ sync กับ selectedMonth ถ้ายังไม่ได้เลือก
  useEffect(() => {
    if (!selectedMonth) {
      setSelectedMonth(mobileDisplayMonth);
    }
  }, [mobileDisplayMonth]);

  // Render เดือนเดียวสำหรับ mobile
  const renderMobileMonth = (year: number, month: number) => {
    const monthInsts = getMonthInstallments(year, month);
    const isSelected = selectedMonth?.year === year && selectedMonth?.month === month;

    return (
      <div
        onClick={() =>
          setSelectedMonth(
            isSelected ? null : { year, month }
          )
        }
        className={`
          w-full p-6 rounded-2xl border-2 text-left transition-all duration-200 cursor-pointer
          ${getStatusColor(year, month)}
          ${isSelected ? 'ring-4 ring-blue-500 ring-offset-2 shadow-2xl scale-105' : ''}
        `}
      >
        <div className="font-bold text-xl mb-2 text-gray-800">
          {getThaiMonthName(month)}
        </div>
        <div className="text-sm text-gray-600 mb-4 font-medium">
          {getEnglishMonthName(month)} {year}
        </div>
        <div className="text-2xl font-bold text-gray-800">
          {monthInsts.length > 0 ? (
            <>
              {monthInsts.length} รายการ
              <div className="text-sm font-normal mt-2">
                รวม{' '}
                {new Intl.NumberFormat('th-TH', {
                  style: 'currency',
                  currency: 'THB',
                  minimumFractionDigits: 0,
                }).format(
                  monthInsts.reduce(
                    (sum, inst) => sum + inst.monthlyPayment,
                    0
                  )
                )}
              </div>
            </>
          ) : (
            <span className="text-gray-400">-</span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl border-2 border-gray-200 shadow-xl p-6">
      <h2 className="text-3xl font-bold mb-6 text-gray-800">ปฎิทินการผ่อนชำระ</h2>

      {/* Mobile View - แสดงเดือนเดียวพร้อม navigation */}
      <div className="md:hidden mb-6">
        {/* Dropdown เลือกเดือน/ปี */}
        <div className="mb-4">
          <select
            value={`${mobileDisplayMonth.year}-${String(mobileDisplayMonth.month).padStart(2, '0')}`}
            onChange={(e) => {
              const [year, month] = e.target.value.split('-').map(Number);
              setMobileDisplayMonth({ year, month });
              // เมื่อเปลี่ยนเดือนจาก dropdown ให้เลือกเดือนนั้นทันที
              setSelectedMonth({ year, month });
            }}
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-semibold text-gray-800 bg-white"
          >
            {allMonthsOptions.map(({ year, month, label }) => (
              <option key={label} value={label}>
                {getThaiMonthName(month)} {year} / {getEnglishMonthName(month)} {year}
              </option>
            ))}
          </select>
        </div>

        {/* Navigation และเดือนที่แสดง */}
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={() => navigateMonth('prev')}
            className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-200 flex items-center justify-center font-bold text-xl"
            aria-label="Previous month"
          >
            ←
          </button>
          
          <div
            className="flex-1"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {renderMobileMonth(mobileDisplayMonth.year, mobileDisplayMonth.month)}
          </div>
          
          <button
            onClick={() => navigateMonth('next')}
            className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-200 flex items-center justify-center font-bold text-xl"
            aria-label="Next month"
          >
            →
          </button>
        </div>

        {/* Hint สำหรับ swipe */}
        <p className="text-xs text-gray-500 text-center mt-2">
          💡 ปัดซ้าย/ขวาเพื่อเปลี่ยนเดือน
        </p>
      </div>

      {/* Desktop View - แสดง grid ของหลายเดือน */}
      <div className="hidden md:grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4 mb-6">
        {months.map(({ year, month, label }) => {
          const monthInsts = getMonthInstallments(year, month);
          const isSelected =
            selectedMonth?.year === year && selectedMonth?.month === month;

          return (
            <button
              key={label}
              onClick={() =>
                setSelectedMonth(
                  isSelected ? null : { year, month }
                )
              }
              className={`
                p-5 rounded-2xl border-2 text-left transition-all duration-200
                ${getStatusColor(year, month)}
                ${isSelected ? 'ring-4 ring-blue-500 ring-offset-2 shadow-2xl scale-105' : ''}
                hover:shadow-xl hover:scale-105 transform
              `}
            >
              <div className="font-bold text-base mb-1.5 text-gray-800">
                {getThaiMonthName(month)}
              </div>
              <div className="text-xs text-gray-600 mb-3 font-medium">
                {getEnglishMonthName(month)} {year}
              </div>
              <div className="text-lg font-bold text-gray-800">
                {monthInsts.length > 0 ? (
                  <>
                    {monthInsts.length} รายการ
                    <div className="text-xs font-normal mt-1">
                      รวม{' '}
                      {new Intl.NumberFormat('th-TH', {
                        style: 'currency',
                        currency: 'THB',
                        minimumFractionDigits: 0,
                      }).format(
                        monthInsts.reduce(
                          (sum, inst) => sum + inst.monthlyPayment,
                          0
                        )
                      )}
                    </div>
                  </>
                ) : (
                  <span className="text-gray-400">-</span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* แสดง summary เมื่อเลือกเดือน (ทั้ง mobile และ desktop) */}
      {selectedMonth && (
        <div className="mt-6">
          <MonthlySummary
            installments={installments}
            year={selectedMonth.year}
            month={selectedMonth.month}
          />
          
          {/* ปุ่มเลือกแผนการผ่อนชำระ */}
          {plannedInstallments.length > 0 && !selectedPlanned && (
            <div className="mt-6">
              <h3 className="text-xl font-bold mb-4 text-gray-800">ลองใช้แผนการผ่อนชำระ</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {plannedInstallments
                  .filter(p => p.isActive)
                  .map(planned => (
                    <button
                      key={planned.id}
                      onClick={() =>
                        setSelectedPlanned({
                          planned,
                          year: selectedMonth.year,
                          month: selectedMonth.month,
                          months: planned.minMonths,
                        })
                      }
                      className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl hover:from-purple-100 hover:to-pink-100 text-left transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-bold bg-purple-500 text-white px-3 py-1.5 rounded-full shadow-md">
                          {planned.category}
                        </span>
                      </div>
                      <div className="font-bold text-base text-gray-800 mb-1">{planned.name}</div>
                      <div className="text-xs text-gray-600 font-medium">
                        คลิกเพื่อลองใช้ในปฏิทิน
                      </div>
                    </button>
                  ))}
              </div>
            </div>
          )}

          {/* แสดงผลลัพธ์แผนการผ่อนชำระ */}
          {selectedPlanned && (
            <div className="mt-6 bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-2xl border-2 border-purple-300 shadow-xl">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-bold bg-purple-500 text-white px-3 py-1.5 rounded-full shadow-md">
                      {selectedPlanned.planned.category}
                    </span>
                    <span className="text-xs font-bold bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1.5 rounded-full shadow-md">
                      แผนการผ่อน
                    </span>
                  </div>
                  <h3 className="font-bold text-xl mb-2 text-gray-800">
                    {selectedPlanned.planned.name}
                  </h3>
                  <p className="text-sm font-medium text-gray-700 mb-1">
                    ยอดทั้งหมด: {new Intl.NumberFormat('th-TH', {
                      style: 'currency',
                      currency: 'THB',
                      minimumFractionDigits: 0,
                    }).format(selectedPlanned.planned.totalAmount)}
                  </p>
                  <p className="text-sm text-gray-600">
                    ดอกเบี้ย: {selectedPlanned.planned.interestRate}%
                  </p>
                </div>
                <button
                  onClick={() => setSelectedPlanned(null)}
                  className="text-gray-500 hover:text-gray-700 hover:bg-white/50 rounded-full p-1.5 text-xl font-bold transition-all duration-200"
                  aria-label="Close"
                >
                  ×
                </button>
              </div>

              <div className="mb-5">
                <label className="block text-sm font-bold mb-3 text-gray-700">
                  จำนวนเดือน: <span className="font-extrabold text-purple-600 text-lg">{selectedPlanned.months} เดือน</span>
                </label>
                <input
                  type="range"
                  min={selectedPlanned.planned.minMonths}
                  max={selectedPlanned.planned.maxMonths}
                  value={selectedPlanned.months}
                  onChange={e =>
                    setSelectedPlanned({
                      ...selectedPlanned,
                      months: parseInt(e.target.value),
                    })
                  }
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-500"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1 font-medium">
                  <span>{selectedPlanned.planned.minMonths} เดือน</span>
                  <span>{selectedPlanned.planned.maxMonths} เดือน</span>
                </div>
              </div>

              <div className="bg-white/80 backdrop-blur-sm p-5 rounded-xl border-2 border-purple-300 shadow-lg">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-bold text-gray-700">เริ่มผ่อน:</span>
                    <span className="font-bold text-gray-800">
                      {getThaiMonthName(selectedPlanned.month)} {selectedPlanned.year}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-bold text-gray-700">จบผ่อน:</span>
                    <span className="font-bold text-gray-800">
                      {(() => {
                        const endDate = new Date(
                          selectedPlanned.year,
                          selectedPlanned.month - 1 + selectedPlanned.months,
                          1
                        );
                        return `${getThaiMonthName(endDate.getMonth() + 1)} ${endDate.getFullYear()}`;
                      })()}
                    </span>
                  </div>
                  <div className="border-t-2 border-purple-300 pt-3 mt-3">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-bold text-gray-700">ยอดผ่อนรายเดือน:</span>
                      <span className="text-2xl font-extrabold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                        {new Intl.NumberFormat('th-TH', {
                          style: 'currency',
                          currency: 'THB',
                          minimumFractionDigits: 0,
                        }).format(
                          calculateMonthlyPayment(
                            selectedPlanned.planned.totalAmount,
                            selectedPlanned.planned.interestRate,
                            selectedPlanned.months
                          )
                        )}
                      </span>
                    </div>
                    <div className="text-xs text-gray-600 font-medium">
                      รวมทั้งหมด:{' '}
                      {new Intl.NumberFormat('th-TH', {
                        style: 'currency',
                        currency: 'THB',
                        minimumFractionDigits: 0,
                      }).format(
                        calculateMonthlyPayment(
                          selectedPlanned.planned.totalAmount,
                          selectedPlanned.planned.interestRate,
                          selectedPlanned.months
                        ) * selectedPlanned.months
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 text-xs font-medium text-purple-700 bg-purple-100/80 p-3 rounded-xl border border-purple-200">
                💡 เดือนที่เกี่ยวข้องจะถูก highlight ด้วยสีม่วงในปฏิทินด้านบน
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}



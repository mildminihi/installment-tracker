import { useState, useEffect } from 'react';
import { useInstallments } from './hooks/useInstallments';
import { Calendar } from './components/Calendar';
import { InstallmentForm } from './components/InstallmentForm';
import { MonthlySummary } from './components/MonthlySummary';
import { InstallmentCard } from './components/InstallmentCard';
import { CategoryChart } from './components/CategoryChart';
import { InstallmentSummary } from './components/InstallmentSummary';
import { PlannedInstallmentCard } from './components/PlannedInstallmentCard';
import { PlannedInstallmentForm } from './components/PlannedInstallmentForm';
import { usePlannedInstallments } from './hooks/usePlannedInstallments';
import type { InstallmentFormData, PlannedInstallmentFormData } from './types/installment';
import { getMonthYear } from './utils/dateUtils';
import './App.css';

function App() {
  const {
    installments,
    loading,
    addInstallment,
    deleteInstallment,
    refreshRemainingMonths,
  } = useInstallments();

  const {
    plannedInstallments,
    loading: plannedLoading,
    addPlannedInstallment,
    deletePlannedInstallment,
    toggleActive,
  } = usePlannedInstallments();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingInstallment, setEditingInstallment] = useState<null>(null);
  const [isPlannedFormOpen, setIsPlannedFormOpen] = useState(false);
  const [editingPlanned, setEditingPlanned] = useState<null>(null);

  const now = new Date();
  const currentMonth = getMonthYear(now);

  // อัพเดท remainingMonths เมื่อ component mount และทุกนาที
  useEffect(() => {
    refreshRemainingMonths();
    const interval = setInterval(() => {
      refreshRemainingMonths();
    }, 60000); // อัพเดททุก 1 นาที

    return () => clearInterval(interval);
  }, [refreshRemainingMonths]);

  const handleAddClick = () => {
    setEditingInstallment(null);
    setIsFormOpen(true);
  };

  const handlePlannedAddClick = () => {
    setEditingPlanned(null);
    setIsPlannedFormOpen(true);
  };

  const handleFormSubmit = (data: InstallmentFormData) => {
    addInstallment(data);
  };

  const handlePlannedFormSubmit = (data: PlannedInstallmentFormData) => {
    addPlannedInstallment(data);
  };

  const handleDelete = (id: string) => {
    if (confirm('คุณแน่ใจหรือไม่ว่าต้องการลบรายการนี้?')) {
      deleteInstallment(id);
    }
  };

  const handlePlannedDelete = (id: string) => {
    if (confirm('คุณแน่ใจหรือไม่ว่าต้องการลบแผนการผ่อนชำระนี้?')) {
      deletePlannedInstallment(id);
    }
  };

  if (loading || plannedLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mb-4"></div>
          <div className="text-xl font-semibold text-gray-700">กำลังโหลด...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <header className="mb-10">
          <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 shadow-xl border border-white/20">
            <h1 className="text-5xl font-extrabold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">
              Installment Tracker
            </h1>
            <p className="text-gray-600 text-lg">
              ติดตามยอดผ่อนชำระรายเดือน / Monthly Installment Tracker
            </p>
          </div>
        </header>

        {/* Current Month Summary */}
        <section className="mb-8">
          <MonthlySummary
            installments={installments}
            year={currentMonth.year}
            month={currentMonth.month}
          />
        </section>

        {/* Installment Summary */}
        {installments.length > 0 && (
          <section className="mb-8">
            <InstallmentSummary installments={installments} />
          </section>
        )}

        {/* Add Buttons */}
        <div className="mb-8 flex gap-4 flex-wrap">
          <button
            onClick={handleAddClick}
            className="group bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-4 px-8 rounded-xl text-lg flex items-center gap-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
          >
            <span className="text-2xl group-hover:scale-110 transition-transform">+</span>
            <span>เพิ่มข้อมูลผ่อนชำระ</span>
          </button>
          <button
            onClick={handlePlannedAddClick}
            className="group bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white font-semibold py-4 px-8 rounded-xl text-lg flex items-center gap-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
          >
            <span className="text-2xl group-hover:scale-110 transition-transform">📋</span>
            <span>วางแผนยอดผ่อนชำระ</span>
          </button>
        </div>

        {/* Planned Installments */}
        {plannedInstallments.length > 0 && (
          <section className="mb-10">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3 text-gray-800">
              <span className="text-3xl">📋</span>
              <span>แผนการผ่อนชำระ</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {plannedInstallments.map(planned => (
                <PlannedInstallmentCard
                  key={planned.id}
                  planned={planned}
                  onDelete={handlePlannedDelete}
                  onToggleActive={toggleActive}
                />
              ))}
            </div>
          </section>
        )}

        {/* Calendar View */}
        <section className="mb-8">
          <Calendar 
            installments={installments} 
            plannedInstallments={plannedInstallments}
          />
        </section>

        {/* Category Chart */}
        {installments.length > 0 && (
          <section className="mb-8">
            <CategoryChart installments={installments} />
          </section>
        )}

        {/* All Installments List */}
        <section>
          <h2 className="text-3xl font-bold mb-6 text-gray-800">รายการผ่อนชำระทั้งหมด</h2>
          {installments.length === 0 ? (
            <div className="text-center py-16 bg-white/60 backdrop-blur-sm rounded-2xl border-2 border-dashed border-gray-300 shadow-lg">
              <div className="text-6xl mb-4">📊</div>
              <p className="text-gray-600 text-xl mb-2 font-medium">
                ยังไม่มีรายการผ่อนชำระ
              </p>
              <p className="text-gray-500 text-sm">
                กดปุ่ม "+" เพื่อเพิ่มรายการใหม่
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {installments.map(installment => (
                <InstallmentCard
                  key={installment.id}
                  installment={installment}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </section>

        {/* Form Modals */}
        <InstallmentForm
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          onSubmit={handleFormSubmit}
          editingInstallment={editingInstallment}
        />
        <PlannedInstallmentForm
          isOpen={isPlannedFormOpen}
          onClose={() => setIsPlannedFormOpen(false)}
          onSubmit={handlePlannedFormSubmit}
          editingPlanned={editingPlanned}
        />

        {/* Footer */}
        <footer className="mt-16 pt-8 border-t border-gray-300/50 text-center">
          <p className="text-gray-500 text-sm">
            Created by <span className="font-semibold text-gray-700 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">mildminihi</span>
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;

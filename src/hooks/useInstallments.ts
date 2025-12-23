import { useState, useEffect, useCallback } from 'react';
import type { Installment, InstallmentFormData } from '../types/installment';
import {
  calculateMonthlyPayment,
  calculateTotalAmount,
  calculateRemainingMonths,
} from '../utils/calculations';

const STORAGE_KEY = 'installment-tracker-installments';

export function useInstallments() {
  const [installments, setInstallments] = useState<Installment[]>([]);
  const [loading, setLoading] = useState(true);

  // โหลดข้อมูลจาก localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Installment[];
        // อัพเดท remainingMonths, category และ name สำหรับทุกรายการ
        const updated = parsed.map(inst => ({
          ...inst,
          remainingMonths: calculateRemainingMonths(
            inst.startDate,
            inst.months
          ),
          // ถ้าข้อมูลเก่าไม่มี category ให้ใส่ default
          category: inst.category || 'อื่นๆ',
          // ถ้าข้อมูลเก่าไม่มี name ให้ใส่ default
          name: inst.name || '',
        }));
        setInstallments(updated);
      }
    } catch (error) {
      console.error('Error loading installments:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // บันทึกข้อมูลลง localStorage
  const saveToStorage = useCallback((data: Installment[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving installments:', error);
    }
  }, []);

  // เพิ่มรายการใหม่
  const addInstallment = useCallback(
    (formData: InstallmentFormData) => {
      console.log('addInstallment called with formData:', formData);
      let totalAmount = formData.totalAmount;
      let monthlyPayment: number;

      // ถ้ากรอกแบบรายเดือน ให้คำนวณยอดทั้งหมด
      if (formData.inputMode === 'monthly' && formData.monthlyPayment !== undefined && formData.monthlyPayment > 0) {
        console.log('Using monthly payment mode');
        monthlyPayment = formData.monthlyPayment;
        totalAmount = calculateTotalAmount(
          monthlyPayment,
          formData.interestRate,
          formData.months
        );
        console.log('Calculated totalAmount:', totalAmount);
      } else {
        // กรอกแบบยอดทั้งหมด
        console.log('Using total amount mode, totalAmount:', totalAmount);
        if (!totalAmount || totalAmount <= 0) {
          console.error('Invalid totalAmount:', totalAmount);
          alert('ยอดทั้งหมดต้องมากกว่า 0');
          return;
        }
        monthlyPayment = calculateMonthlyPayment(
          totalAmount,
          formData.interestRate,
          formData.months
        );
        console.log('Calculated monthlyPayment:', monthlyPayment);
      }

      const remainingMonths = calculateRemainingMonths(
        formData.startDate,
        formData.months
      );

      const newInstallment: Installment = {
        id: crypto.randomUUID(),
        name: formData.name,
        totalAmount,
        interestRate: formData.interestRate,
        months: formData.months,
        startDate: formData.startDate,
        paymentDay: formData.paymentDay,
        monthlyPayment,
        remainingMonths,
        category: formData.category,
      };

      console.log('Created new installment:', newInstallment);
      
      // ใช้ functional update เพื่อให้ได้ค่า installments ล่าสุด
      setInstallments(prev => {
        console.log('Current installments (prev):', prev);
        const updated = [...prev, newInstallment];
        console.log('Updated installments:', updated);
        saveToStorage(updated);
        return updated;
      });
      
      console.log('Installment added successfully');
      return newInstallment;
    },
    [saveToStorage]
  );

  // อัพเดทรายการ
  const updateInstallment = useCallback(
    (id: string, formData: InstallmentFormData) => {
      let totalAmount = formData.totalAmount;
      let monthlyPayment: number;

      // ถ้ากรอกแบบรายเดือน ให้คำนวณยอดทั้งหมด
      if (formData.inputMode === 'monthly' && formData.monthlyPayment) {
        monthlyPayment = formData.monthlyPayment;
        totalAmount = calculateTotalAmount(
          monthlyPayment,
          formData.interestRate,
          formData.months
        );
      } else {
        // กรอกแบบยอดทั้งหมด
        monthlyPayment = calculateMonthlyPayment(
          totalAmount,
          formData.interestRate,
          formData.months
        );
      }

      const remainingMonths = calculateRemainingMonths(
        formData.startDate,
        formData.months
      );

      setInstallments(prev => {
        const updated = prev.map(inst =>
          inst.id === id
            ? {
                ...inst,
                name: formData.name,
                totalAmount,
                interestRate: formData.interestRate,
                months: formData.months,
                startDate: formData.startDate,
                paymentDay: formData.paymentDay,
                monthlyPayment,
                remainingMonths,
                category: formData.category,
              }
            : inst
        );
        saveToStorage(updated);
        return updated;
      });
    },
    [saveToStorage]
  );

  // ลบรายการ
  const deleteInstallment = useCallback(
    (id: string) => {
      setInstallments(prev => {
        const updated = prev.filter(inst => inst.id !== id);
        saveToStorage(updated);
        return updated;
      });
    },
    [saveToStorage]
  );

  // อัพเดท remainingMonths สำหรับทุกรายการ (เรียกเมื่อเวลาผ่านไป)
  const refreshRemainingMonths = useCallback(() => {
    setInstallments(prev => {
      const updated = prev.map(inst => ({
        ...inst,
        remainingMonths: calculateRemainingMonths(inst.startDate, inst.months),
      }));
      saveToStorage(updated);
      return updated;
    });
  }, [saveToStorage]);

  return {
    installments,
    loading,
    addInstallment,
    updateInstallment,
    deleteInstallment,
    refreshRemainingMonths,
  };
}


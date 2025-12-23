import { useState, useEffect, useCallback } from 'react';
import type { PlannedInstallment, PlannedInstallmentFormData } from '../types/installment';

const STORAGE_KEY = 'installment-tracker-planned-installments';

export function usePlannedInstallments() {
  const [plannedInstallments, setPlannedInstallments] = useState<PlannedInstallment[]>([]);
  const [loading, setLoading] = useState(true);

  // โหลดข้อมูลจาก localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as PlannedInstallment[];
        setPlannedInstallments(parsed);
      }
    } catch (error) {
      console.error('Error loading planned installments:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // บันทึกข้อมูลลง localStorage
  const saveToStorage = useCallback((data: PlannedInstallment[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving planned installments:', error);
    }
  }, []);

  // เพิ่มรายการใหม่
  const addPlannedInstallment = useCallback(
    (formData: PlannedInstallmentFormData) => {
      const newPlanned: PlannedInstallment = {
        id: crypto.randomUUID(),
        ...formData,
        isActive: true,
      };

      setPlannedInstallments(prev => {
        const updated = [...prev, newPlanned];
        saveToStorage(updated);
        return updated;
      });
      return newPlanned;
    },
    [saveToStorage]
  );

  // อัพเดทรายการ
  const updatePlannedInstallment = useCallback(
    (id: string, formData: PlannedInstallmentFormData) => {
      setPlannedInstallments(prev => {
        const updated = prev.map(item =>
          item.id === id
            ? {
                ...item,
                ...formData,
              }
            : item
        );
        saveToStorage(updated);
        return updated;
      });
    },
    [saveToStorage]
  );

  // ลบรายการ
  const deletePlannedInstallment = useCallback(
    (id: string) => {
      setPlannedInstallments(prev => {
        const updated = prev.filter(item => item.id !== id);
        saveToStorage(updated);
        return updated;
      });
    },
    [saveToStorage]
  );

  // เปิด/ปิดการแสดงผล
  const toggleActive = useCallback(
    (id: string) => {
      setPlannedInstallments(prev => {
        const updated = prev.map(item =>
          item.id === id ? { ...item, isActive: !item.isActive } : item
        );
        saveToStorage(updated);
        return updated;
      });
    },
    [saveToStorage]
  );

  return {
    plannedInstallments,
    loading,
    addPlannedInstallment,
    updatePlannedInstallment,
    deletePlannedInstallment,
    toggleActive,
  };
}


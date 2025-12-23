import { useState, useEffect } from 'react';
import type { PlannedInstallmentFormData, PlannedInstallment } from '../types/installment';
import { CATEGORIES } from '../types/installment';

interface PlannedInstallmentFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: PlannedInstallmentFormData) => void;
  editingPlanned?: PlannedInstallment | null;
}

export function PlannedInstallmentForm({
  isOpen,
  onClose,
  onSubmit,
  editingPlanned,
}: PlannedInstallmentFormProps) {
  const [formData, setFormData] = useState<PlannedInstallmentFormData>({
    name: '',
    totalAmount: 0,
    interestRate: 0,
    minMonths: 1,
    maxMonths: 10,
    category: 'อื่นๆ',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof PlannedInstallmentFormData, string>>>({});

  useEffect(() => {
    if (editingPlanned) {
      setFormData({
        name: editingPlanned.name,
        totalAmount: editingPlanned.totalAmount,
        interestRate: editingPlanned.interestRate,
        minMonths: editingPlanned.minMonths,
        maxMonths: editingPlanned.maxMonths,
        category: editingPlanned.category,
      });
    } else {
      setFormData({
        name: '',
        totalAmount: 0,
        interestRate: 0,
        minMonths: 1,
        maxMonths: 10,
        category: 'อื่นๆ',
      });
    }
    setErrors({});
  }, [editingPlanned, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newErrors: Partial<Record<keyof PlannedInstallmentFormData, string>> = {};
    
    if (!formData.name || formData.name.trim() === '') {
      newErrors.name = 'กรุณากรอกชื่อยอดชำระ';
    }
    
    if (!formData.totalAmount || formData.totalAmount <= 0) {
      newErrors.totalAmount = 'ยอดทั้งหมดต้องมากกว่า 0';
    }

    if (formData.interestRate < 0) {
      newErrors.interestRate = 'อัตราดอกเบี้ยต้องไม่น้อยกว่า 0';
    }

    if (formData.minMonths < 1) {
      newErrors.minMonths = 'จำนวนเดือนขั้นต่ำต้องมากกว่าหรือเท่ากับ 1';
    }

    if (formData.maxMonths < formData.minMonths) {
      newErrors.maxMonths = 'จำนวนเดือนสูงสุดต้องมากกว่าหรือเท่ากับจำนวนเดือนขั้นต่ำ';
    }

    setErrors(newErrors);
    
    if (Object.keys(newErrors).length === 0) {
      onSubmit(formData);
      onClose();
    }
  };

  if (!isOpen) return null;

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white/95 backdrop-blur-lg rounded-2xl p-8 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto shadow-2xl border-2 border-white/20">
        <h2 className="text-2xl font-extrabold mb-6 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
          {editingPlanned ? 'แก้ไขแผนการผ่อนชำระ' : 'เพิ่มแผนการผ่อนชำระ'}
        </h2>

        {hasErrors && (
          <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-xl shadow-md">
            <p className="text-red-600 text-sm font-bold mb-2">กรุณากรอกข้อมูลให้ครบถ้วน:</p>
            <ul className="list-disc list-inside text-red-600 text-sm space-y-1">
              {errors.name && <li>{errors.name}</li>}
              {errors.totalAmount && <li>{errors.totalAmount}</li>}
              {errors.interestRate && <li>{errors.interestRate}</li>}
              {errors.minMonths && <li>{errors.minMonths}</li>}
              {errors.maxMonths && <li>{errors.maxMonths}</li>}
            </ul>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">
              ชื่อยอดชำระ <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              placeholder="เช่น Mac mini, iPhone, รถยนต์"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
            />
            {errors.name && (
              <p className="text-red-500 text-sm mt-1">{errors.name}</p>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">
              ยอดทั้งหมด (บาท) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={formData.totalAmount === 0 ? '' : formData.totalAmount || ''}
              onChange={e => {
                const value = e.target.value;
                setFormData({ 
                  ...formData, 
                  totalAmount: value === '' ? 0 : parseFloat(value) || 0 
                });
              }}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
            />
            {errors.totalAmount && (
              <p className="text-red-500 text-sm mt-1">{errors.totalAmount}</p>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">
              อัตราดอกเบี้ย (%)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder="0"
              value={formData.interestRate === 0 ? '' : formData.interestRate || ''}
              onChange={e => {
                const value = e.target.value;
                setFormData({ 
                  ...formData, 
                  interestRate: value === '' ? 0 : parseFloat(value) || 0 
                });
              }}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
            />
            {errors.interestRate && (
              <p className="text-red-500 text-sm mt-1">{errors.interestRate}</p>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">
              ประเภทค่าใช้จ่าย
            </label>
            <select
              value={formData.category}
              onChange={e =>
                setFormData({ ...formData, category: e.target.value as typeof formData.category })
              }
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
            >
              {CATEGORIES.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                เดือนขั้นต่ำ
              </label>
              <input
                type="number"
                min="1"
                value={formData.minMonths || ''}
                onChange={e =>
                  setFormData({ ...formData, minMonths: parseInt(e.target.value) || 1 })
                }
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
              />
              {errors.minMonths && (
                <p className="text-red-500 text-sm mt-1">{errors.minMonths}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                เดือนสูงสุด
              </label>
              <input
                type="number"
                min="1"
                value={formData.maxMonths || ''}
                onChange={e =>
                  setFormData({ ...formData, maxMonths: parseInt(e.target.value) || 10 })
                }
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200"
              />
              {errors.maxMonths && (
                <p className="text-red-500 text-sm mt-1">{errors.maxMonths}</p>
              )}
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 border-2 border-gray-300 rounded-xl hover:bg-gray-100 font-semibold transition-all duration-200"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-xl hover:from-purple-600 hover:to-pink-700 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
            >
              {editingPlanned ? 'บันทึก' : 'เพิ่ม'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


import { useState, useEffect } from 'react';
import type { InstallmentFormData, Installment } from '../types/installment';
import { CATEGORIES } from '../types/installment';
import { formatDate } from '../utils/dateUtils';

interface InstallmentFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: InstallmentFormData) => void;
  editingInstallment?: Installment | null;
}

export function InstallmentForm({
  isOpen,
  onClose,
  onSubmit,
  editingInstallment,
}: InstallmentFormProps) {
  const [inputMode, setInputMode] = useState<'total' | 'monthly'>('total');
  const [formData, setFormData] = useState<InstallmentFormData>({
    name: '',
    totalAmount: 0,
    monthlyPayment: undefined,
    interestRate: 0,
    months: 1,
    startDate: formatDate(new Date()),
    paymentDay: 1,
    inputMode: 'total',
    category: 'อื่นๆ',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof InstallmentFormData, string>>>({});

  useEffect(() => {
    if (editingInstallment) {
      setFormData({
        name: editingInstallment.name || '',
        totalAmount: editingInstallment.totalAmount,
        monthlyPayment: editingInstallment.monthlyPayment,
        interestRate: editingInstallment.interestRate,
        months: editingInstallment.months,
        startDate: editingInstallment.startDate,
        paymentDay: editingInstallment.paymentDay,
        inputMode: 'total',
        category: editingInstallment.category,
      });
      setInputMode('total');
    } else {
      setFormData({
        name: '',
        totalAmount: 0,
        monthlyPayment: undefined,
        interestRate: 0,
        months: 1,
        startDate: formatDate(new Date()),
        paymentDay: 1,
        inputMode: 'total',
        category: 'อื่นๆ',
      });
      setInputMode('total');
    }
    setErrors({});
  }, [editingInstallment, isOpen]);


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form submit - formData:', formData);
    console.log('Form submit - inputMode:', inputMode);
    
    // Validate first
    const newErrors: Partial<Record<keyof InstallmentFormData, string>> = {};
    
    if (!formData.name || formData.name.trim() === '') {
      newErrors.name = 'กรุณากรอกชื่อยอดชำระ';
    }
    
    if (inputMode === 'total') {
      if (!formData.totalAmount || formData.totalAmount <= 0) {
        newErrors.totalAmount = 'ยอดทั้งหมดต้องมากกว่า 0';
      }
    } else {
      if (formData.monthlyPayment === undefined || formData.monthlyPayment === null || formData.monthlyPayment <= 0) {
        newErrors.monthlyPayment = 'ยอดรายเดือนต้องมากกว่า 0';
      }
    }

    if (formData.interestRate < 0) {
      newErrors.interestRate = 'อัตราดอกเบี้ยต้องไม่น้อยกว่า 0';
    }

    if (!formData.months || formData.months < 1) {
      newErrors.months = 'จำนวนเดือนต้องมากกว่าหรือเท่ากับ 1';
    }

    if (formData.paymentDay < 1 || formData.paymentDay > 31) {
      newErrors.paymentDay = 'วันที่จ่ายต้องอยู่ระหว่าง 1-31';
    }

    if (!formData.startDate) {
      newErrors.startDate = 'กรุณาเลือกวันที่เริ่มผ่อน';
    }

    setErrors(newErrors);
    const isValid = Object.keys(newErrors).length === 0;
    
    console.log('Validation result:', isValid);
    console.log('Errors:', newErrors);
    
    if (isValid) {
      const submitData = {
        ...formData,
        inputMode: inputMode,
      };
      console.log('Submitting data:', submitData);
      onSubmit(submitData);
      onClose();
    } else {
      console.log('Validation failed, errors:', newErrors);
      // Don't close the form if validation fails
    }
  };

  if (!isOpen) return null;

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white/95 backdrop-blur-lg rounded-2xl p-8 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto shadow-2xl border-2 border-white/20">
        <h2 className="text-2xl font-extrabold mb-6 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
          {editingInstallment ? 'แก้ไขข้อมูลผ่อนชำระ' : 'เพิ่มข้อมูลผ่อนชำระ'}
        </h2>

        {hasErrors && (
          <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-xl shadow-md">
            <p className="text-red-600 text-sm font-bold mb-2">กรุณากรอกข้อมูลให้ครบถ้วน:</p>
            <ul className="list-disc list-inside text-red-600 text-sm space-y-1">
              {errors.name && <li>{errors.name}</li>}
              {errors.totalAmount && <li>{errors.totalAmount}</li>}
              {errors.monthlyPayment && <li>{errors.monthlyPayment}</li>}
              {errors.interestRate && <li>{errors.interestRate}</li>}
              {errors.months && <li>{errors.months}</li>}
              {errors.paymentDay && <li>{errors.paymentDay}</li>}
              {errors.startDate && <li>{errors.startDate}</li>}
            </ul>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* ชื่อยอดชำระ */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">
              ชื่อยอดชำระ <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={e =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="เช่น บัตรเครดิต, ผ่อนรถ, ผ่อนบ้าน"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
            />
            {errors.name && (
              <p className="text-red-500 text-sm mt-1">{errors.name}</p>
            )}
          </div>

          {/* เลือกโหมดการกรอกข้อมูล */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">
              เลือกวิธีกรอกข้อมูล
            </label>
            <div className="flex gap-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="inputMode"
                  value="total"
                  checked={inputMode === 'total'}
                  onChange={() => setInputMode('total')}
                  className="mr-2"
                />
                <span>ยอดทั้งหมด</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="inputMode"
                  value="monthly"
                  checked={inputMode === 'monthly'}
                  onChange={() => setInputMode('monthly')}
                  className="mr-2"
                />
                <span>ยอดรายเดือน</span>
              </label>
            </div>
          </div>

          {/* ฟิลด์ยอดทั้งหมด หรือ ยอดรายเดือน */}
          {inputMode === 'total' ? (
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">
                ยอดทั้งหมด (บาท)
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
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              />
              {errors.totalAmount && (
                <p className="text-red-500 text-sm mt-1">{errors.totalAmount}</p>
              )}
            </div>
          ) : (
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">
                ยอดรายเดือน (บาท)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="0"
                value={formData.monthlyPayment === undefined || formData.monthlyPayment === 0 ? '' : formData.monthlyPayment}
                onChange={e => {
                  const value = e.target.value;
                  setFormData({ 
                    ...formData, 
                    monthlyPayment: value === '' ? undefined : parseFloat(value) || 0 
                  });
                }}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              />
              {errors.monthlyPayment && (
                <p className="text-red-500 text-sm mt-1">{errors.monthlyPayment}</p>
              )}
            </div>
          )}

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
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
            />
            {errors.interestRate && (
              <p className="text-red-500 text-sm mt-1">{errors.interestRate}</p>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">
              จำนวนเดือน
            </label>
            <input
              type="number"
              min="1"
              value={formData.months || ''}
              onChange={e =>
                setFormData({ ...formData, months: parseInt(e.target.value) || 1 })
              }
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
            />
            {errors.months && (
              <p className="text-red-500 text-sm mt-1">{errors.months}</p>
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
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
            >
              {CATEGORIES.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">
              วันที่เริ่มผ่อน
            </label>
            <input
              type="date"
              value={formData.startDate}
              onChange={e =>
                setFormData({ ...formData, startDate: e.target.value })
              }
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
            />
            {errors.startDate && (
              <p className="text-red-500 text-sm mt-1">{errors.startDate}</p>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">
              วันที่จ่ายของเดือน (1-31)
            </label>
            <select
              value={formData.paymentDay}
              onChange={e =>
                setFormData({ ...formData, paymentDay: parseInt(e.target.value) })
              }
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
            >
              {Array.from({ length: 31 }, (_, i) => i + 1).map(day => (
                <option key={day} value={day}>
                  วันที่ {day}
                </option>
              ))}
            </select>
            {errors.paymentDay && (
              <p className="text-red-500 text-sm mt-1">{errors.paymentDay}</p>
            )}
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
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl hover:from-blue-600 hover:to-indigo-700 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
            >
              {editingInstallment ? 'บันทึก' : 'เพิ่ม'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


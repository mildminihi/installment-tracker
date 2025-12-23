import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import type { Installment } from '../types/installment';
import { CATEGORIES } from '../types/installment';

interface CategoryChartProps {
  installments: Installment[];
}

const COLORS = [
  '#0088FE', // Blue
  '#00C49F', // Green
  '#FFBB28', // Yellow
  '#FF8042', // Orange
  '#8884D8', // Purple
  '#82CA9D', // Light Green
  '#FFC658', // Light Orange
];

export function CategoryChart({ installments }: CategoryChartProps) {
  // คำนวณยอดรวมตาม category
  const categoryData = CATEGORIES.map(category => {
    const categoryInstallments = installments.filter(inst => inst.category === category);
    const totalAmount = categoryInstallments.reduce((sum, inst) => sum + inst.totalAmount, 0);
    return {
      name: category,
      value: totalAmount,
      count: categoryInstallments.length,
    };
  }).filter(item => item.value > 0); // แสดงเฉพาะที่มียอด

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="bg-white/95 backdrop-blur-md p-4 border-2 border-gray-200 rounded-xl shadow-xl">
          <p className="font-bold text-gray-800 mb-2">{data.name}</p>
          <p className="text-blue-600 font-semibold">
            ยอดรวม: {formatCurrency(data.value)}
          </p>
          <p className="text-gray-600 text-sm font-medium">
            จำนวนรายการ: {data.payload.count} รายการ
          </p>
        </div>
      );
    }
    return null;
  };

  const CustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    if (percent < 0.05) return null; // ไม่แสดง label ถ้าเปอร์เซ็นต์น้อยกว่า 5%

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor={x > cx ? 'start' : 'end'}
        dominantBaseline="central"
        fontSize={12}
        fontWeight="bold"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  if (categoryData.length === 0) {
    return (
      <div className="bg-white/80 backdrop-blur-sm p-12 rounded-2xl border-2 border-gray-200 shadow-lg text-center">
        <div className="text-5xl mb-4">📊</div>
        <p className="text-gray-600 font-medium">ยังไม่มีข้อมูลสำหรับแสดงกราฟ</p>
      </div>
    );
  }

  return (
    <div className="bg-white/80 backdrop-blur-sm p-8 rounded-2xl border-2 border-gray-200 shadow-xl">
      <h2 className="text-3xl font-extrabold mb-6 text-gray-800">ยอดผ่อนชำระตามประเภท</h2>
      <ResponsiveContainer width="100%" height={400}>
        <PieChart>
          <Pie
            data={categoryData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={CustomLabel}
            outerRadius={120}
            fill="#8884d8"
            dataKey="value"
          >
            {categoryData.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            verticalAlign="bottom"
            height={36}
            formatter={(value) => {
              const data = categoryData.find(d => d.name === value);
              return `${value} (${data ? formatCurrency(data.value) : ''})`;
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      
      {/* ตารางสรุป */}
      <div className="mt-8">
        <h3 className="text-xl font-bold mb-4 text-gray-800">สรุปยอดตามประเภท</h3>
        <div className="overflow-x-auto rounded-xl border-2 border-gray-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-300">
                <th className="text-left p-4 font-bold text-gray-700">ประเภท</th>
                <th className="text-right p-4 font-bold text-gray-700">จำนวนรายการ</th>
                <th className="text-right p-4 font-bold text-gray-700">ยอดรวม</th>
                <th className="text-right p-4 font-bold text-gray-700">เปอร์เซ็นต์</th>
              </tr>
            </thead>
            <tbody>
              {categoryData
                .sort((a, b) => b.value - a.value)
                .map((item, index) => {
                  const total = categoryData.reduce((sum, d) => sum + d.value, 0);
                  const percentage = ((item.value / total) * 100).toFixed(1);
                  return (
                    <tr key={item.name} className="border-b border-gray-200 hover:bg-gray-50/50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-5 h-5 rounded-full shadow-md"
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          />
                          <span className="font-semibold text-gray-800">{item.name}</span>
                        </div>
                      </td>
                      <td className="text-right p-4 font-medium">{item.count}</td>
                      <td className="text-right p-4 font-bold text-gray-800">
                        {formatCurrency(item.value)}
                      </td>
                      <td className="text-right p-4 font-bold text-gray-700">{percentage}%</td>
                    </tr>
                  );
                })}
            </tbody>
            <tfoot>
              <tr className="bg-gradient-to-r from-gray-100 to-gray-200 border-t-2 border-gray-300 font-bold">
                <td className="p-4 text-gray-800">รวม</td>
                <td className="text-right p-4 text-gray-800">
                  {categoryData.reduce((sum, d) => sum + d.count, 0)}
                </td>
                <td className="text-right p-4 text-gray-800">
                  {formatCurrency(categoryData.reduce((sum, d) => sum + d.value, 0))}
                </td>
                <td className="text-right p-4 text-gray-800">100%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}


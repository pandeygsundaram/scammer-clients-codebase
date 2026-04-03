    // components/workspace/hoardings/BillboardStats.tsx
    // Figma-matched compact stat cards

    import { motion } from 'framer-motion';

    interface BillboardStatsProps {
      total: number;
      available: number;
      booked: number;
      maintenance: number;
    }

    export function BillboardStats({ total, available, booked, maintenance }: BillboardStatsProps) {
      const stats = [
        { label: 'Total Billboards', value: total,       color: 'text-[#0F172A]' },
        { label: 'Available Now',    value: available,    color: 'text-green-600' },
        { label: 'Booked',           value: booked,       color: 'text-blue-600' },
        { label: 'Under Maintenance',value: maintenance,  color: 'text-amber-600' },
      ];

      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white border border-slate-200 rounded-xl shadow-sm p-4"
            >
              <p className="text-xs text-slate-600">{stat.label}</p>
              <p className={`text-xl font-bold mt-0.5 ${stat.color}`}>{stat.value}</p>
            </motion.div>
          ))}
        </div>
      );
    }

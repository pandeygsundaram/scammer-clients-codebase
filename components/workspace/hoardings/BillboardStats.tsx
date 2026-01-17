

import { motion } from 'framer-motion';

interface StatCardProps {
  label: string;
  value: string | number;
  color?: 'default' | 'green' | 'blue' | 'red';
}

function StatCard({ label, value, color = 'default' }: StatCardProps) {
  const colorClasses = {
    default: 'text-foreground',
    green: 'text-status-available',
    blue: 'text-primary',
    red: 'text-destructive',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-lg p-4 flex-1 min-w-[180px]"
    >
      <p className="text-sm text-muted-foreground mb-1">{label}</p>
      <p className={`text-2xl font-bold ${colorClasses[color]}`}>{value}</p>
    </motion.div>
  );
}

interface BillboardStatsProps {
  total: number;
  available: number;
  booked: number;
  maintenance: number;
}

export function BillboardStats({ total, available, booked, maintenance }: BillboardStatsProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ staggerChildren: 0.1 }}
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
    >
      <StatCard label="Total Billboards" value={total} color="default" />
      <StatCard label="Available Now" value={available} color="green" />
      <StatCard label="Booked" value={booked} color="blue" />
      <StatCard label="Under Maintenance" value={maintenance} color="red" />
    </motion.div>
  );
}

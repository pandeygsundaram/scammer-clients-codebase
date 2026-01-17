import React from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ElementType;

  trend?: {
    value: string;
    label?: string;
    direction: "up" | "down" | "neutral";
  };

  badge?: {
    text: string;
    variant?: "success" | "warning" | "danger" | "info";
    icon?: React.ElementType;
  };

  subtitle?: string;

  className?: string;
  iconColorClass?: string;
  iconBgClass?: string;
}

const BADGE_VARIANTS = {
  success: "bg-green-100 text-green-700",
  warning: "bg-yellow-100 text-yellow-700",
  danger: "bg-red-100 text-red-700",
  info: "bg-blue-100 text-blue-700",
};

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  trend,
  badge,
  subtitle,
  className = "",
  iconColorClass = "text-blue-600",
  iconBgClass = "bg-blue-50",
}) => {
  const getTrendDetails = () => {
    if (!trend) return null;

    switch (trend.direction) {
      case "up":
        return { color: "text-green-600", Icon: TrendingUp };
      case "down":
        return { color: "text-red-600", Icon: TrendingDown };
      default:
        return { color: "text-gray-500", Icon: Minus };
    }
  };

  const trendDetails = getTrendDetails();

  return (
    <div
      className={`
        bg-white rounded-2xl border border-gray-100
        shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)]
        p-6 flex justify-between items-start
        transition-all hover:shadow-md
        w-60
        ${className}
      `}
    >
      {/* Left section */}
      <div className="flex flex-col gap-1">
        <h3 className="text-sm font-medium text-gray-500">{title}</h3>

        <div className="text-3xl font-extrabold text-gray-900">{value}</div>

        {/* Subtitle */}
        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}

        {/* Trend */}
        {trend && trendDetails && (
          <div
            className={`flex items-center gap-1.5 mt-2 text-sm font-medium ${trendDetails.color}`}
          >
            <trendDetails.Icon size={16} strokeWidth={2.5} />
            <span>
              {trend.direction === "up" ? "+" : ""}
              {trend.value}
            </span>
            {trend.label && (
              <span className="text-gray-400 font-normal ml-0.5">
                {trend.label}
              </span>
            )}
          </div>
        )}

        {/* Badge */}
        {badge && (
          <div
            className={`
              mt-2 inline-flex items-center gap-1.5
              rounded-full px-3 py-1 text-xs font-medium
              ${BADGE_VARIANTS[badge.variant ?? "info"]}
            `}
          >
            {badge.icon && <badge.icon size={14} />}
            {badge.text}
          </div>
        )}
      </div>

      {/* Right icon */}
      <div
        className={`p-3.5 rounded-xl flex items-center justify-center ${iconBgClass} ${iconColorClass}`}
      >
        <Icon size={24} strokeWidth={2} />
      </div>
    </div>
  );
};

export default StatCard;

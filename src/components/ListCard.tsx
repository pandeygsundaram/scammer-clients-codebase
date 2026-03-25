import { Users } from "lucide-react";

/* ---------------- TYPES ---------------- */

type BadgeVariant = "default" | "success" | "warning";

interface BadgeConfig {
  label: string;
  variant?: BadgeVariant;
}

interface ListItem {
  itemType?: "list"; // default
  id: string;
  avatarUrl?: string;
  title: string;
  subtitle?: string;
  badges?: BadgeConfig[];
  rightMeta?: {
    type: "count" | "date";
    value: number | string;
    label?: string;
  };
  actionIcon?: React.ElementType;
}

interface ScheduleItem {
  itemType: "schedule";
  id: string;
  day: string;
  month: string;
  title: string;
  subtitle: string;
  modeBadge: BadgeConfig;
  location: string;
}

type DashboardItem = ListItem | ScheduleItem;

interface DashboardListCardProps {
  title: string;
  subtitle?: string;
  onViewAll?: () => void;
  items: DashboardItem[];

  /** 🔧 Custom styling */
  className?: string; // card wrapper
  contentClassName?: string; // list wrapper
  itemClassName?: string; // each row
  style?: React.CSSProperties; // inline escape hatch
}

/* ---------------- COMPONENT ---------------- */

export function DashboardListCard({
  title,
  subtitle,
  onViewAll,
  items,
  className = "w-full",
  contentClassName = "",
  itemClassName = "",
  style,
}: DashboardListCardProps) {
  return (
    <div
      style={style}
      className={`
        bg-white rounded-2xl border border-gray-100 p-6
        ${className}
      `}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-gray-900">{title}</h3>
          {subtitle && (
            <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>
          )}
        </div>

        {onViewAll && (
          <button
            onClick={onViewAll}
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            View All
          </button>
        )}
      </div>

      {/* Items */}
      <div className={`divide-y divide-gray-100 ${contentClassName}`}>
        {items.map((item) => {
          const isSchedule = item.itemType === "schedule";

          /* ───────────── LIST ROW ───────────── */
          if (!isSchedule) {
            return (
              <div
                key={item.id}
                className={`
                  flex flex-col sm:flex-row sm:items-center
                  justify-between py-4 gap-3
                  ${itemClassName}
                `}
              >
                {/* Left */}
                <div className="flex items-start gap-3">
                  {item.avatarUrl && (
                    <img
                      src={item.avatarUrl}
                      alt={item.title}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  )}

                  <div>
                    <p className="font-medium text-gray-900">{item.title}</p>

                    {item.subtitle && (
                      <p className="text-sm text-gray-500">{item.subtitle}</p>
                    )}

                    {item.badges && (
                      <div className="flex gap-2 mt-1 flex-wrap">
                        {item.badges.map((badge, i) => (
                          <span
                            key={i}
                            className={`px-2.5 py-1 rounded-full text-xs font-medium
                              ${
                                badge.variant === "success"
                                  ? "bg-green-100 text-green-700"
                                  : badge.variant === "warning"
                                    ? "bg-yellow-100 text-yellow-700"
                                    : "bg-gray-100 text-gray-700"
                              }
                            `}
                          >
                            {badge.label}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right */}
                <div className="flex items-center gap-4">
                  {item.rightMeta?.type === "count" && (
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <Users size={16} />
                      <span>
                        {item.rightMeta.value} {item.rightMeta.label}
                      </span>
                    </div>
                  )}

                  {item.rightMeta?.type === "date" && (
                    <span className="text-sm text-gray-400">
                      {item.rightMeta.value}
                    </span>
                  )}

                  {item.actionIcon && (
                    <item.actionIcon
                      size={18}
                      className="text-gray-500 cursor-pointer"
                    />
                  )}
                </div>
              </div>
            );
          }

          /* ───────────── SCHEDULE ROW ───────────── */
          return (
            <div key={item.id} className={`flex gap-4 py-5 ${itemClassName}`}>
              {/* Date */}
              <div className="flex flex-col items-center min-w-[48px]">
                <span className="text-xl font-bold text-gray-900">
                  {item.day}
                </span>
                <span className="text-xs text-gray-500 uppercase">
                  {item.month}
                </span>
              </div>

              {/* Details */}
              <div className="flex flex-col gap-1">
                <p className="font-medium text-gray-900">{item.title}</p>
                <p className="text-sm text-gray-500">{item.subtitle}</p>

                <div className="flex flex-wrap gap-2 mt-1">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-medium
                      ${
                        item.modeBadge.variant === "success"
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-700"
                      }
                    `}
                  >
                    {item.modeBadge.label}
                  </span>

                  <span className="text-sm text-gray-500">{item.location}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

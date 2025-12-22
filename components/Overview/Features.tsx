import { Cpu } from "lucide-react"; // Example icon, you can replace

export default function Features() {
  const specs = [
    { label: "System", value: "Mac Pro Rack (M2 Ultra)" },
    { label: "Memory/Storage", value: "192GB RAM, 8TB NVMe RAID" },
    { label: "Displays", value: "Dual Apple Studio Display + 65\" Client TV" },
    { label: "Power", value: "20kVA Online UPS (Isolation Transformer)" },
  ];

  return (
    <div className="p-6 bg-white rounded-xl shadow-md border border-gray-200">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-gray-100 rounded-full">
          <Cpu className="w-6 h-6 text-gray-700" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900 text-lg">Workstation & Power</h3>
          <p className="text-gray-500 text-sm">High-performance computing</p>
        </div>
      </div>

      {/* Specs */}
      <div className="flex flex-col gap-2">
        {specs.map((spec, idx) => (
          <div key={idx} className="flex justify-between text-sm">
            <span className="text-gray-500">{spec.label}</span>
            <span className="text-gray-900 font-medium">{spec.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

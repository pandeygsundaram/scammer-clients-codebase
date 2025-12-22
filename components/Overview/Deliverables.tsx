import { useState } from "react";

interface DeliverableItem {
  id: number;
  name: string;
  desc: string;
  price: number;
}

const deliverables: DeliverableItem[] = [
  { id: 1, name: "RAW MONO WAV", desc: "Session File", price: 2500 },
  { id: 2, name: "COMBINED MIX", desc: "Combined dialogue track", price: 3500 },
  { id: 3, name: "SYNC SESSION", desc: "Dialogue synced with video", price: 5000 },
];

const Deliverables: React.FC = () => {
  const [selected, setSelected] = useState<number[]>([]);

  const handleToggle = (id: number) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className=" rounded-md p-4 w-full max-w-md">
      <h2 className="text-lg font-semibold mb-4">DELIVERABLES & MASTERING</h2>
      <div className="flex flex-col gap-3">
        {deliverables.map((item) => (
          <label
            key={item.id}
            className="flex justify-between items-center p-4 rounded-2xl cursor-pointer bg-gray-100"
          >
            <div>
              <input
                type="checkbox"
                checked={selected.includes(item.id)}
                onChange={() => handleToggle(item.id)}
                className="mr-3"
              />
              <span className="font-medium">{item.name}</span>
              <p className="text-gray-500 text-sm">{item.desc}</p>
            </div>
            <span className="font-semibold">+₹{item.price.toLocaleString()}</span>
          </label>
        ))}
      </div>
    </div>
  );
};

export default Deliverables;

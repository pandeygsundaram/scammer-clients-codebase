import { useState } from "react";

const ratePlans = [
  {
    id: 1,
    title: "Hourly Rate",
    amount: "₹2,500",
    extra: "Total Amt",
    input: true,
    inputLabel: "hours",
  },
  {
    id: 2,
    title: "Hourly Rate",
    amount: "₹2,500",
    extra: "Total Amt",
    input: false,
  },
  {
    id: 3,
    title: "Day Shift (8 hrs)",
    amount: "₹18,000 /day",
    input: false,
  },
  {
    id: 4,
    title: "Bulk Hours (Movie PKG))",
    amount: "₹2,000 /hr (bulk)",
    input: false,

  },
];

export default function RatePlan({selected, setSelected}:{selected:number,setSelected:Function, }) {
 

  return (
    <div className="flex flex-col gap-4">
      {ratePlans.map((plan) => (
        <div
          key={plan.id}
          onClick={() => setSelected(plan.id)}
          className={`w-full flex flex-col px-4 py-2 border-2 rounded-lg text-left transition-colors cursor-pointer
            ${selected === plan.id ? "border-gray-900 bg-gray-50" : "border-gray-300 hover:bg-gray-50"}`}
        >
          <div className="flex items-center justify-between">
            <p className="font-bold text-gray-900 text-sm uppercase">{plan.title}</p>
            {plan.input && (
              <input
                type="radio"
                checked={selected === plan.id}
                readOnly
                className="w-4 h-4"
              />
            )}
          </div>
          <div className="flex items-center justify-between mt-2">
            <span className="text-md font-bold text-black">
              {plan.amount}{" "}
              {plan.extra && <span className="text-gray-500 text-xs">{plan.extra}</span>}
            </span>
            {plan.input && (
              <span className="text-xs text-gray-600">
                <input
                  type="number"
                  defaultValue={1}
                  className="w-9 text-sm border border-gray-300 rounded focus:outline-none focus:border-blue-500"
                />{" "}
                {plan.inputLabel}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

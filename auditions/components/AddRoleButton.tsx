'use client";

interface AddRoleButtonProps {
    onAdd: () => void;
}

export function AddRoleButton({ onAdd }: AddRoleButtonProps) {
    return (
        <button
            onClick={onAdd}
            className="w-full rounded-xl bg-blue-600 py-3 text-white font-semibold"
        >
            + Add Role to List
        </button>
    );
}

export type DropdownOption<T extends string> = {
    value: T;
    label: string;
};

export type ActionItem = {
    label: string;
    icon: React.ReactNode;
    onClick: () => void;
    destructive?: boolean;
    disabled?: boolean;
};

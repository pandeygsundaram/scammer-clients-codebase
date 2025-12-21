import SidebarLayout from "@/components/dashboard/SidebarLayout";



export default function layout({ children }: { children: React.ReactNode }) {
    return <SidebarLayout>{children}</SidebarLayout>;
}

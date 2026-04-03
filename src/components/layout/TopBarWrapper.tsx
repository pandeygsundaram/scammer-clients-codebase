import { auth } from '@/lib/auth/authConfig';
import { TopBar } from './TopBar';

interface TopBarWrapperProps {
  sidebarExpanded?: boolean;
  onSearch?: (query: string) => void;
  onLocationFilter?: (location: string) => void;
  onLanguageFilter?: (language: string) => void;
  onFormatFilter?: (format: string) => void;
  onSortChange?: (sort: string) => void;
}

export default async function TopBarWrapper(props: TopBarWrapperProps) {
  // Fetch the authenticated user session
  const session = await auth();
  const user = session?.user;

  return (
    <TopBar
      {...props}
      userName={user?.name || undefined}
      userEmail={user?.email || undefined}
    />
  );
}

// app/newspaper/page.tsx
import { auth } from '@/lib/auth/authConfig';
import { redirect } from 'next/navigation';
import NewspaperPageClient from './NewspaperPageClient';

export default async function NewspaperPage() {
  // Fetch authenticated session
  const session = await auth();
  const user = session?.user;

  // Redirect to login if not authenticated
  if (!user) {
    redirect('/auth/login');
  }

  return (
    <NewspaperPageClient 
      userName={user.name || undefined}
      userEmail={user.email || undefined}
    />
  );
}

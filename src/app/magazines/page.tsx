// app/magazine-ad/page.tsx
import { auth } from '@/lib/auth/authConfig';
import { redirect } from 'next/navigation';
import MagazinePageClient from './MagazinePageClient';

export default async function MagazinePage() {
  // Fetch authenticated session
  const session = await auth();
  const user = session?.user;

  // Redirect to login if not authenticated
  if (!user) {
    redirect('/auth/login');
  }

  return (
    <MagazinePageClient 
      userName={user.name || undefined}
      userEmail={user.email || undefined}
    />
  );
}

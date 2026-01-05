// app/radio-ad/page.tsx
import { auth } from '@/lib/auth/authConfig';
import { redirect } from 'next/navigation';
import RadioPageClient from './RadioPageClient';

export default async function RadioPage() {
  // Fetch authenticated session
  const session = await auth();
  const user = session?.user;

  // Redirect to login if not authenticated
  if (!user) {
    redirect('/auth/login');
  }

  return (
    <RadioPageClient 
      userName={user.name || undefined}
      userEmail={user.email || undefined}
    />
  );
}
// app/script/[id]/broadcast-media/radio-ad/page.tsx
import { auth } from '@/lib/auth/authConfig';
import { redirect } from 'next/navigation';
import RadioPageClient from './RadioPageClient';

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function RadioPage({ params }: PageProps) {
  const { id } = await params;

  const session = await auth();
  const user = session?.user;

  if (!user) {
    redirect('/auth/login');
  }

  return (
    <RadioPageClient
      movieId={id}
      userName={user.name ?? undefined}
      userEmail={user.email ?? undefined}
    />
  );
}

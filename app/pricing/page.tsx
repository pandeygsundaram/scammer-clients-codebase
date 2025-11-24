import { auth } from '@/lib/auth/authConfig';
import { redirect } from 'next/navigation';
import Sidebar from '@/components/home/sidebar';
import Topbar from '@/components/home/topbar';
import Pricing from '@/components/pricing/Pricing';


export default async function PricingPage() {
  const session = await auth();
  const user = session?.user;

  if (!user) {
    redirect('/auth/login');
  }

  return (
    <div
      className="flex min-h-screen text-gray-800"
      style={{
        backgroundImage: "url('/bg.svg')",
        backgroundPosition: 'center',
        backgroundSize: 'cover',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
      }}
    >
      <Sidebar active='Pricing' />

      <div className="flex-1 flex flex-col md:ml-64">
        <Topbar name={user.name!} />
       
        
        
        <Pricing />
      </div>
    </div>
  );



}
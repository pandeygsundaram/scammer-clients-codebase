import { auth } from '@/lib/auth/authConfig';
import { redirect } from 'next/navigation';
import Sidebar from '@/components/home/sidebar';
import Topbar from '@/components/home/topbar';
import Pricing from '@/components/pricing/Pricing';
import Image from 'next/image';
import ProjectsIntro from '@/components/movies/ProjectsIntro';


export default async function MoviesCreateNewPage() {
    const session = await auth();
    const user = session?.user;

    if (!user) {
        redirect('/auth/login');
    }

    return (
        <div
            className="flex min-h-screen text-gray-800"

        >
            <Sidebar active='Movies' />

            <div className="flex-1 flex flex-col md:ml-64 bg-blue-50">
                <Topbar name={user.name!} />
            
                <ProjectsIntro />

            </div>
        </div>
    );



}
import Image from "next/image";
import { getMovies } from "@/lib/movies/getMovies";

export default async function RecentProjects() {
  // fallback static projects (ids as strings so we can assign movie ids)
  let projects: { id: string; title: string; image: string }[] = [
    { id: '1', title: "Byewind", image: "/movie1.jpg" },
    { id: '2', title: "Natali Craig", image: "/movie2.jpg" },
    { id: '3', title: "Orlando Diggs", image: "/movie3.jpg" },
  ];

  try {
    const movies = await getMovies();
    if (Array.isArray(movies) && movies.length > 0) {
      projects = movies.slice(0, 3).map((m) => ({
        id: m.id,
        title: m.projectName || "Untitled",
        image: m.image == 'default' ?  '/movieplaceholder.jpg' : m.image || "/movieplaceholder.jpg",
      }));
    }
  } catch (e) {
    // If fetching fails (for example unauthenticated), keep fallback projects
    // Optionally log the error for debugging
    // console.error('Failed to load recent movies', e);
  }

  return (
    <div className="bg-white p-5 rounded-xl shadow-sm mb-6">
      <h3 className="text-base font-semibold mb-4">Recent Projects</h3>
      <div className="flex items-start gap-4">
        {projects.map((p) => (
          <a
            key={p.id}
            href={`/script/${p.id}`}
            title={p.title}
            aria-label={`Open project ${p.title}`}
            className="w-28 flex flex-col items-center px-2 py-2 rounded-lg overflow-hidden bg-white shadow-sm group hover:shadow-lg transition-transform duration-150 ease-out hover:-translate-y-1"
          >
            <div className="w-24 h-24 rounded-lg overflow-hidden relative bg-gray-100">
              <Image src={p.image} alt={p.title} fill className="object-cover" />
            </div>
            <div className="mt-3 text-sm text-center text-gray-800 font-medium truncate w-full px-1">
              {p.title}
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}

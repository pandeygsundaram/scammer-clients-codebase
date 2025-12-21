import {
  Bell,
  MessageSquare,
  ChevronDown,
  MoreVertical,
  FileText,
  DollarSign,
} from 'lucide-react';

export default function Header({isCollapsed, setIsCollapsed}:{isCollapsed:boolean, setIsCollapsed:Function}) {
  return (
    <header className="bg-white border-b border-gray-200 px-4 sm:px-6 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* LEFT SECTION */}
        <div className="flex items-center gap-3 sm:gap-8 flex-wrap">
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Project */}
            <button className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
              <FileText className="w-4 h-4 text-blue-600" />
              <span className="text-sm text-gray-700 hidden sm:inline">
                Project Name
              </span>
            </button>

            {/* Budget */}
            <button className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-full hover:bg-blue-100 transition-colors">
              <DollarSign className="w-4 h-4 text-blue-600" />
              <span className="text-sm text-blue-600 font-medium hidden sm:inline">
                Budget
              </span>
            </button>
          </div>
        </div>

        {/* RIGHT SECTION */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Notifications */}
          <button className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <Bell className="w-5 h-5 text-gray-600" />
            <span className="absolute top-1 right-1 bg-red-500 text-white text-xs w-4 h-4 flex items-center justify-center rounded-full">
              2
            </span>
          </button>

          {/* Messages */}
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors hidden md:flex">
            <MessageSquare className="w-5 h-5 text-gray-600" />
          </button>

          {/* Language */}
          <button className="items-center gap-1.5 px-2 py-1.5 hover:bg-gray-100 rounded-lg transition-colors hidden md:flex">
            <div className="w-6 h-4 bg-blue-700 relative overflow-hidden rounded-sm" />
            <span className="text-sm text-gray-700">English</span>
            <ChevronDown className="w-4 h-4 text-gray-500" />
          </button>

          {/* Profile */}
          <div className="flex items-center gap-2">
            <img
              src="https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop"
              alt="Profile"
              className="w-8 h-8 rounded-full object-cover"
            />
            <div className="hidden md:flex flex-col">
              <span className="text-sm font-medium text-gray-800">Sam</span>
              <span className="text-xs text-gray-500">Smith</span>
            </div>
          </div>

          {/* More */}
          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <MoreVertical className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>
    </header>
  );
}

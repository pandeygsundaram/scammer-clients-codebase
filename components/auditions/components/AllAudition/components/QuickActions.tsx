import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Archive,
  Calendar,
  Copy,
  Download,
  Edit,
  Eye,
  MoreVertical,
  Pause,
  Send,
  Share2,
  Trash2,
} from "lucide-react";
import React from "react";

export default function QuickActions() {
  return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="w-full">
            <MoreVertical className="w-3.5 h-3.5 mr-1.5" />
            Actions
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuLabel className="text-xs">
            Quick Actions
          </DropdownMenuLabel>
          <DropdownMenuItem>
            <Eye className="w-4 h-4 mr-2" />
            View Details
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Edit className="w-4 h-4 mr-2" />
            Edit Audition
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Send className="w-4 h-4 mr-2" />
            Message Applicants
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Calendar className="w-4 h-4 mr-2" />
            Extend Deadline
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem>
            <Copy className="w-4 h-4 mr-2" />
            Duplicate Audition
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Share2 className="w-4 h-4 mr-2" />
            Share Link
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Download className="w-4 h-4 mr-2" />
            Export Applications
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem>
            <Pause className="w-4 h-4 mr-2" />
            Pause Audition
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Archive className="w-4 h-4 mr-2" />
            Archive
          </DropdownMenuItem>
          <DropdownMenuItem className="text-red-600">
            <Trash2 className="w-4 h-4 mr-2" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
  );
}

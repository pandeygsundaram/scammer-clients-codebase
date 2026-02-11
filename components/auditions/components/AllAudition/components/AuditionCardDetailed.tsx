import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@radix-ui/react-checkbox";
import {
  Archive,
  BarChart3,
  Camera,
  Clapperboard,
  Clock,
  Copy,
  DollarSign,
  Download,
  Edit,
  ExternalLink,
  Eye,
  MapPin,
  MoreVertical,
  Send,
  Share2,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

// Detailed Card Component - Updated for real data
export default function AuditionCardDetailed({
  audition,
  isSelected,
  onToggleSelect,
  getStatusBadge,
  getPriorityBadge,
  isFeatured,
  onToggleFeatured,
  onNavigateToPipeline,
}: any) {
  const getHealthStatus = () => {
    const daysUntilDeadline = Math.ceil(
      (new Date(audition.auditionDetails?.endDate || 0).getTime() -
        new Date().getTime()) /
        (1000 * 60 * 60 * 24),
    );
    const applications = audition.totalApplications || 0;

    if (daysUntilDeadline < 3 && applications < 10)
      return {
        status: "critical",
        color: "bg-red-500",
        text: "text-red-700",
        label: "Critical - Low applications & deadline approaching",
      };
    if (applications < 20)
      return {
        status: "attention",
        color: "bg-amber-500",
        text: "text-amber-700",
        label: "Needs Attention - Below average performance",
      };
    return {
      status: "healthy",
      color: "bg-green-500",
      text: "text-green-700",
      label: "Healthy - Good application flow",
    };
  };

  const health = getHealthStatus();

  return (
    <Card
      className={`hover:shadow-lg transition-all ${isSelected ? "ring-2 ring-blue-600" : ""}`}
    >
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <Checkbox
            checked={isSelected}
            onCheckedChange={onToggleSelect}
            className="mt-1"
          />

          <div className="flex-1">
            {/* Header with Health Status */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2 flex-wrap">
                  {isFeatured && (
                    <Badge className="bg-amber-100 text-amber-700 border-amber-200">
                      <Star className="w-3 h-3 mr-1" />
                      Featured
                    </Badge>
                  )}
                  {getStatusBadge(audition.status)}
                  {getPriorityBadge(audition.priority)}
                </div>
                <h3 className="font-bold text-xl mb-1">{audition.roleName}</h3>
                <p className="text-muted-foreground">{audition.projectTitle}</p>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <DropdownMenuLabel className="text-xs">
                    Quick Actions
                  </DropdownMenuLabel>
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFeatured();
                    }}
                  >
                    <Star
                      className={`w-4 h-4 mr-2 ${isFeatured ? "fill-amber-500 text-amber-500" : ""}`}
                    />
                    {isFeatured ? "Remove from Featured" : "Mark as Featured"}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <Eye className="w-4 h-4 mr-2" />
                    View Full Details
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Audition
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <Copy className="w-4 h-4 mr-2" />
                    Duplicate Audition
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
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
            </div>

            {/* Audition Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              <div className="flex items-center gap-2 text-sm">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  {!audition.isForCrew ? (
                    <Camera className="w-5 h-5 text-blue-600" />
                  ) : (
                    <Clapperboard className="w-5 h-5 text-blue-600" />
                  )}
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Role Type</div>
                  <div className="font-medium">
                    {!audition.isForCrew ? "Cast" : "Crew"}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Location</div>
                  <div className="font-medium line-clamp-1">
                    {audition.auditionDetails?.location || "TBD"}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <DollarSign className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">
                    Compensation
                  </div>
                  <div className="font-medium">
                    {audition.compensation?.paymentAmount || "TBD"}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Clock className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Deadline</div>
                  <div className="font-medium">
                    {new Date(
                      audition.auditionDetails?.endDate || 0,
                    ).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>

            <Separator className="mb-4" />

            {/* Performance Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-4">
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="p-3 text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {audition.totalApplications || 0}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Applications
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-green-50 border-green-200">
                <CardContent className="p-3 text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {audition.acceptedApplications || 0}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Accepted
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-purple-50 border-purple-200">
                <CardContent className="p-3 text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {audition.selectedCandidate ? 1 : 0}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Selected
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-amber-50 border-amber-200">
                <CardContent className="p-3 text-center">
                  <div className="text-2xl font-bold text-amber-600">0</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Interviews
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-slate-50 border-slate-200">
                <CardContent className="p-3 text-center">
                  <div className="text-2xl font-bold text-slate-600">0%</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Conversion
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Producer Action Buttons */}
            <div className="flex flex-wrap gap-2">
              <Button
                className="bg-blue-600 hover:bg-blue-700"
                size="sm"
                onClick={() => onNavigateToPipeline?.(audition.id)}
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Go to Pipeline
              </Button>
              <Button variant="outline" size="sm">
                <Send className="w-4 h-4 mr-2" />
                Message Applicants
              </Button>
              <Button variant="outline" size="sm">
                <BarChart3 className="w-4 h-4 mr-2" />
                View Analytics
              </Button>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export Data
              </Button>
              <Button variant="outline" size="sm">
                <Share2 className="w-4 h-4 mr-2" />
                Share Link
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

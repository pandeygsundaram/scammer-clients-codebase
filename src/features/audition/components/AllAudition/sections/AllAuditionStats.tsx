import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Film, CheckCircle2, Users, TrendingUp, Bell } from "lucide-react";

interface AllAuditionStatsProps {
  statistics: any;
  totalAuditions: number;
}

export function AllAuditionStats({ statistics, totalAuditions }: AllAuditionStatsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Auditions</p>
              <h3 className="text-2xl font-bold mt-1">
                {statistics?.totalAuditions || totalAuditions}
              </h3>
              <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                Active: {statistics?.activeAuditions || 0}
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <Film className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Active Auditions</p>
              <h3 className="text-2xl font-bold mt-1">
                {statistics?.activeAuditions || 0}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <Badge
                  variant="outline"
                  className="text-xs bg-amber-50 text-amber-700 border-amber-200"
                >
                  {statistics?.draftAuditions || 0} draft
                </Badge>
              </div>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Applications</p>
              <h3 className="text-2xl font-bold mt-1">
                {statistics?.totalApplications || 0}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <Badge className="text-xs bg-red-100 text-red-700 border-0">
                  <Bell className="w-3 h-3 mr-1" />
                  New
                </Badge>
              </div>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Avg. Conversion</p>
              <h3 className="text-2xl font-bold mt-1">
                {statistics?.avgConversionRate?.toFixed(1) || "0"}%
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                views → applications
              </p>
            </div>
            <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-amber-600" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

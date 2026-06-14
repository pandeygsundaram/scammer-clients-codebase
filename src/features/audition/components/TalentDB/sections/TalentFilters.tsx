import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, MessageSquare, LayoutGrid, List, CheckCircle2, XCircle } from "lucide-react";

interface TalentFiltersProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  filterType: string;
  setFilterType: (t: string) => void;
  showContactedOnly: boolean;
  setShowContactedOnly: (s: boolean) => void;
  contactedIdsCount: number;
  viewMode: "grid" | "list";
  setViewMode: (v: any) => void;
  filterDepartment: string;
  setFilterDepartment: (d: string) => void;
  departments: any[];
  isDeptLoading: boolean;
  filterSubcategory: string;
  setFilterSubcategory: (s: string) => void;
}

export function TalentFilters({
  searchQuery,
  setSearchQuery,
  filterType,
  setFilterType,
  showContactedOnly,
  setShowContactedOnly,
  contactedIdsCount,
  viewMode,
  setViewMode,
  filterDepartment,
  setFilterDepartment,
  departments,
  isDeptLoading,
  totalCounts,
  filterSubcategory,
  setFilterSubcategory,
}: TalentFiltersProps) {
  return (
    <Card className="border border-zinc-200 shadow-sm rounded-xl bg-linear-to-br from-white to-zinc-50/30">
      <CardContent className="pt-6">
        <div className="space-y-4">
          {showContactedOnly && (
            <div className="bg-green-50 text-green-700 px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 whitespace-nowrap border border-green-200">
              <CheckCircle2 className="w-4 h-4" />
              Filtering Active Chats
              <Button
                variant="ghost"
                size="sm"
                className="h-5 w-5 p-0 hover:bg-green-200 rounded-full ml-1"
                onClick={() => setShowContactedOnly(false)}
              >
                <XCircle className="w-3.5 h-3.5" />
              </Button>
            </div>
          )}

          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex-1 relative min-w-0">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, city, location..."
                value={searchQuery}
                className="pl-8"
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-[150px] h-10">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Cast">Cast</SelectItem>
                <SelectItem value="Crew">Crew</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant={showContactedOnly ? "default" : "outline"}
              onClick={() => setShowContactedOnly(!showContactedOnly)}
              className={
                showContactedOnly
                  ? "bg-green-700 hover:bg-green-800 text-white border-transparent h-10"
                  : "text-muted-foreground h-10"
              }
            >
              <MessageSquare className="w-4 h-4 mr-2" />
              Active Chats
              {contactedIdsCount > 0 && (
                <Badge
                  variant="secondary"
                  className="ml-2 h-5 px-1.5 bg-white/20 text-current"
                >
                  {contactedIdsCount}
                </Badge>
              )}
            </Button>

            <Tabs
              value={viewMode}
              onValueChange={setViewMode}
            >
              <TabsList className="h-10">
                <TabsTrigger value="grid" className="gap-2">
                  <LayoutGrid className="w-4 h-4" />
                  Grid
                </TabsTrigger>
                <TabsTrigger value="list" className="gap-2">
                  <List className="w-4 h-4" />
                  List
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="flex gap-2 items-center overflow-x-auto pb-2 w-full min-w-0">
            <div className="flex items-center gap-2 pr-4 border-r border-zinc-300 shrink-0">
              <span className="font-bold text-zinc-900 leading-none text-[20px]">
                {totalCounts.toLocaleString('en-IN')}
              </span>
              <span className="text-sm text-zinc-500 whitespace-nowrap">
                talents
              </span>
            </div>

            <span className="text-sm text-zinc-600 font-medium whitespace-nowrap shrink-0">
              Departments:
            </span>

            <Button
              variant={filterDepartment === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setFilterDepartment("all")}
              className={
                filterDepartment === "all"
                  ? "bg-[#007FFF] hover:bg-[#0066CC] h-8 whitespace-nowrap shrink-0"
                  : "h-8 whitespace-nowrap shrink-0"
              }
            >
              All
            </Button>

            {isDeptLoading && (
              <span className="text-xs text-zinc-500 ml-2 shrink-0">
                Loading…
              </span>
            )}

            <div className="overflow-x-auto flex items-center gap-2 min-w-0">
              {departments.map((dept) => (
                <Button
                  key={dept.id}
                  variant={filterDepartment === dept.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilterDepartment(dept.id)}
                  className={
                    filterDepartment === dept.id
                      ? "bg-[#007FFF] hover:bg-[#0066CC] h-8 whitespace-nowrap shrink-0"
                      : "h-8 whitespace-nowrap shrink-0"
                  }
                >
                  {dept.name}
                </Button>
              ))}
            </div>
          </div>

          {/* Third Row: Sub-department Filters */}
          {filterDepartment !== "all" && (
            <div className="flex gap-2 items-center pb-3 pt-3 border-t border-zinc-200 bg-linear-to-r from-zinc-50/50 to-transparent px-1">
              <span className="text-xs text-zinc-500 font-semibold mr-2 whitespace-nowrap tracking-wide uppercase">
                Roles:
              </span>

              <div className="flex gap-3 items-center overflow-x-auto">
                <Button
                  variant={filterSubcategory === "" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilterSubcategory("")}
                  className={
                    filterSubcategory === ""
                      ? "bg-[#007FFF] hover:bg-[#0066CC] h-8 whitespace-nowrap shrink-0 text-xs"
                      : "h-8 whitespace-nowrap shrink-0 text-xs"
                  }
                >
                  All Roles
                </Button>

                {departments
                  .find((d) => d.id === filterDepartment)
                  ?.sub_departments.map((sub: any) => (
                    <Button
                      key={sub.id}
                      variant={
                        filterSubcategory === sub.id ? "default" : "outline"
                      }
                      size="sm"
                      onClick={() => setFilterSubcategory(sub.id)}
                      className={
                        filterSubcategory === sub.id
                          ? "bg-[#007FFF] hover:bg-[#0066CC] h-8 whitespace-nowrap shrink-0 text-xs"
                          : "h-8 whitespace-nowrap shrink-0 text-xs"
                      }
                    >
                      {sub.name}
                    </Button>
                  ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

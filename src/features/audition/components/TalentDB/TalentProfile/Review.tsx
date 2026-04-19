import { MessageSquare, Star } from "lucide-react";
import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export default function Review({ userData }: any) {
  const [rating, setRating] = useState<number>(0);

  return (
    <div className="space-y-10">
      <section className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-16 h-16 bg-zinc-50 rounded-full flex items-center justify-center mb-5 ring-1 ring-zinc-100 shadow-sm">
          <MessageSquare className="w-8 h-8 text-zinc-400" />
        </div>

        <h3 className="text-xl font-bold text-zinc-900 mb-2">No reviews yet</h3>

        <p className="text-zinc-500 max-w-[320px] mx-auto mb-8 text-sm leading-relaxed">
          Be the first to share your professional experience working with{" "}
          {userData?.name || "this talent"}.
        </p>

        {/* Write Review Modal */}
        <Dialog>
          <DialogTrigger asChild>
            <button className="bg-[#007FFF] hover:bg-[#0066CC] text-white h-11 px-8 rounded-md font-semibold text-sm transition-all shadow-sm hover:shadow-md flex items-center gap-2 active:scale-95">
              Write a Review
            </button>
          </DialogTrigger>

          <DialogContent className="max-w-lg w-full bg-white border border-zinc-200 rounded-xl p-6 shadow-lg shadow-zinc-200/50 ring-1 ring-black/5">
            <DialogHeader className="mb-4">
              <DialogTitle className="font-bold text-zinc-900">
                New Review
              </DialogTitle>
            </DialogHeader>

            {/* ⭐ Rating */}
            <div className="flex items-center justify-between mb-6">
              <p className="text-xs text-zinc-500">
                Share your honest feedback
              </p>

              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((i) => {
                  const isActive = i <= rating;
                  return (
                    <Star
                      key={i}
                      onClick={() => setRating(i)}
                      className={cn(
                        "w-5 h-5 cursor-pointer transition-colors",
                        isActive
                          ? "text-amber-400 fill-amber-400"
                          : "text-zinc-200 hover:text-amber-400 hover:fill-amber-400",
                      )}
                    />
                  );
                })}
              </div>
            </div>

            <div className="space-y-4 text-left">
              <div className="space-y-1.5">
                <Label
                  htmlFor="project-name"
                  className="text-xs font-semibold text-zinc-700"
                >
                  Project Name
                </Label>
                <Input
                  id="project-name"
                  placeholder="e.g. Fall Winter Campaign"
                  className="h-9 bg-zinc-50/50 border-zinc-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-zinc-700">
                    Project Type
                  </Label>
                  <Select>
                    <SelectTrigger className="h-9 bg-zinc-50/50 border-zinc-200 text-xs">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="feature">Feature Film</SelectItem>
                      <SelectItem value="web-series">Web Series</SelectItem>
                      <SelectItem value="tvc">TV Commercial</SelectItem>
                      <SelectItem value="music-video">Music Video</SelectItem>
                      <SelectItem value="short-film">Short Film</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-zinc-700">
                    Verification
                  </Label>
                  <div className="flex items-center h-9 px-3 rounded-md border border-zinc-200 bg-zinc-50/50">
                    <input
                      type="checkbox"
                      id="verified-booking"
                      defaultChecked
                      className="accent-[#007FFF] w-4 h-4 rounded border-zinc-300"
                    />
                    <label
                      htmlFor="verified-booking"
                      className="ml-2 text-xs text-zinc-700 font-medium cursor-pointer"
                    >
                      Verified Booking
                    </label>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="review-text"
                  className="text-xs font-semibold text-zinc-700"
                >
                  Experience Details
                </Label>
                <Textarea
                  id="review-text"
                  placeholder="How was their punctuality, professionalism, and performance?"
                  className="min-h-[100px] bg-zinc-50/50 border-zinc-200 resize-none text-sm"
                />
              </div>

              <div className="pt-2">
                <Button
                  className="w-full bg-[#007FFF] hover:bg-[#0066CC] text-white font-semibold shadow-sm h-10"
                  onClick={() =>
                    toast.success("Review submitted for moderation")
                  }
                >
                  Submit Review
                </Button>

                <p className="text-[10px] text-zinc-400 text-center mt-3">
                  Reviews are moderated to ensure community guidelines.
                </p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </section>
    </div>
  );
}

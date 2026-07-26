import { StatusScreen } from "@/components/common/StatusScreen";

/**
 * Default 404 page (Next.js App Router). Rendered for any unmatched route.
 */
export default function NotFound() {
  return (
    <StatusScreen
      watermark="404"
      image="/404.png"
      imageAlt="This scene could not be found"
      title="Whoops! We lost a frame."
      subtitle="The scene you're looking for seems to have been cut from the final reel."
    />
  );
}

import { StatusScreen } from "./StatusScreen";

/**
 * "Coming soon / under construction" screen. Drop this into any not-yet-built
 * feature route, or use the /coming-soon page.
 */
export function ComingSoon() {
  return (
    <StatusScreen
      watermark="SOON"
      image="/coming_soon.png"
      imageAlt="Our crew is on set preparing this feature"
      title="Web page under construction"
      subtitle="Our crew is on set and working around the clock to bring this feature to life. Stay tuned for the premiere."
    />
  );
}

export default ComingSoon;

// app/(agency)/marketing/page.tsx

import { redirect } from "next/navigation";

export default function WorkspacePage() {

  redirect("/marketing/settings?initial=true");
  
}

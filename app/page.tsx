import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

export default async function Home() {
  // Check ob Nutzer eingeloggt ist
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    // Wenn ja dann in die App weiterleiten
    redirect("/app");
  }

  // Wenn nein dann Standardmäßig Login Seite aufrufen
  redirect("/login");
}

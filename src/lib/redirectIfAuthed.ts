import { supabase } from "@/lib/supabaseClient";

export async function redirectIfAuthed(router: { push: (path: string) => void }) {
  const { data } = await supabase.auth.getUser();
  if (data.user) router.replace("/");
}

import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import EditorClient from "@/components/EditorClient";

export default async function EditorPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  return <EditorClient user={session} />;
}

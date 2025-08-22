import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function verifyAuth(redirectPath = "/auth/login") {
  const cookieStore = await cookies();
  const authToken = cookieStore.get("auth_tokens")?.value;

  if (!authToken) {
    const callbackUrl =
      typeof window !== "undefined" ? window.location.pathname : "";
    redirect(`${redirectPath}?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }

  return authToken;
}

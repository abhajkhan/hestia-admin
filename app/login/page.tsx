import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import LoginForm from "@/app/login/login-form";
import { authOptions } from "@/lib/auth";

type LoginPageProps = {
  searchParams: Promise<{ callbackUrl?: string }>;
};

function normalizeCallbackUrl(callbackUrl?: string) {
  const fallback = "/admin/dashboard";

  if (!callbackUrl) {
    return fallback;
  }

  try {
    const parsedUrl = new URL(callbackUrl, "http://localhost");
    const normalizedPath = `${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`;

    if (parsedUrl.pathname.startsWith("/login")) {
      return fallback;
    }

    if (!parsedUrl.pathname.startsWith("/admin")) {
      return fallback;
    }

    return normalizedPath;
  } catch {
    return fallback;
  }
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const session = await getServerSession(authOptions);
  const resolvedSearchParams = await searchParams;
  const callbackUrl = normalizeCallbackUrl(resolvedSearchParams.callbackUrl);

  if (session) {
    redirect(callbackUrl);
  }

  return <LoginForm callbackUrl={callbackUrl} />;
}

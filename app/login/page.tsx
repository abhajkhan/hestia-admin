import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import LoginForm from "@/app/login/login-form";
import { authOptions } from "@/lib/auth";
import Image from "next/image";


type LoginPageProps = {
  searchParams: Promise<{ callbackUrl?: string }>;
};

function normalizeCallbackUrl(callbackUrl?: string) {
  const fallback = "/dashboard";

  if (!callbackUrl) {
    return fallback;
  }

  try {
    const parsedUrl = new URL(callbackUrl, "http://localhost");
    const normalizedPath = `${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`;

    if (parsedUrl.pathname.startsWith("/login")) {
      return fallback;
    }

    if (parsedUrl.pathname.startsWith("/admin")) {
      return normalizedPath.replace("/admin", "");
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

  return (
    <div id="signIn-page" className="relative flex min-h-screen items-center justify-center bg-slate-950 overflow-hidden px-4">
      {/* Smooth glowing background effects */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute right-0 top-0 h-[300px] w-[300px] rounded-full bg-blue-600/10 blur-[80px]" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-[400px] w-[400px] rounded-full bg-purple-600/10 blur-[100px]" />

      {/* Login Card Container */}
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/10 bg-slate-900/50 p-8 shadow-2xl backdrop-blur-xl sm:p-10">
      <div className="mb-8 flex flex-col items-center text-center">
        
        {/* Logo Wrapper */}
        <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-2xl bg-white/5 shadow-inner backdrop-blur-md border border-white/10 transition-transform duration-500 hover:scale-105 hover:rotate-3">
        <Image
          src="/images/about-hestia-cursor.png"
          alt="Hestia Logo"
          width={72}
          height={72}
          className="object-contain drop-shadow-[0_0_15px_rgba(8,145,178,0.5)]"
          priority
        />
        </div>

        <h2 className="text-3xl font-bold tracking-tight text-white">Admin Login</h2>
        <p className="mt-2 text-sm text-slate-400">Sign in to manage Hestia'26.</p>
      </div>

      {/* Login Form component handling NextAuth credentials */}
      <LoginForm callbackUrl={callbackUrl} />

      </div>
    </div>
  );
}

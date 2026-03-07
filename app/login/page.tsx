import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import LoginForm from "@/app/login/login-form";
import { authOptions } from "@/lib/auth";

type LoginPageProps = {
  searchParams: Promise<{ callbackUrl?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const session = await getServerSession(authOptions);
  const resolvedSearchParams = await searchParams;

  if (session) {
    redirect(resolvedSearchParams.callbackUrl ?? "/admin/dashboard");
  }

  return <LoginForm callbackUrl={resolvedSearchParams.callbackUrl ?? "/admin/dashboard"} />;
}

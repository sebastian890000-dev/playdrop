import { AuthCard, safeNext } from "@/components/auth/AuthCard";

export const metadata = { title: "Iniciar sesión" };

export default async function LoginPage({ searchParams }) {
  const { next } = await searchParams;
  return <AuthCard next={safeNext(next)} />;
}

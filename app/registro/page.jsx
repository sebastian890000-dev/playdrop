import { AuthCard, safeNext } from "@/components/auth/AuthCard";

export const metadata = { title: "Crear cuenta" };

export default async function RegisterPage({ searchParams }) {
  const { next } = await searchParams;
  return <AuthCard register next={safeNext(next)} />;
}

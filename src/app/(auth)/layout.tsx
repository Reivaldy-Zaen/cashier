import { AuthBookStage } from "@/components/auth-forms";

export default function AuthGroupLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AuthBookStage />
      {children}
    </>
  );
}

"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  useActionState,
  useCallback,
  useEffect,
  useState,
  type InputHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";
import { useFormStatus } from "react-dom";
import { loginAction, registerAdminAction } from "@/actions/auth";
import { BrandLogo } from "@/components/brand-logo";
import { DustFormStage } from "@/components/dust-transition";
import { FieldError, FormMessage } from "@/components/ui";
import { cn, initialActionState } from "@/lib/utils";

export type AuthMode = "login" | "register";

type IconKind = "mail" | "lock" | "user";

function InputLeadingIcon({ kind }: { kind: IconKind }) {
  if (kind === "mail") {
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4">
        <rect x="2.75" y="4.5" width="14.5" height="11" rx="2.25" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M3.5 6L10 10.5L16.5 6"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (kind === "user") {
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4">
        <circle cx="10" cy="6.75" r="3" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M4.5 16.25C4.5 13.6 6.96 11.75 10 11.75C13.04 11.75 15.5 13.6 15.5 16.25"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4">
      <rect x="4.25" y="8.75" width="11.5" height="7.75" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M6.75 8.75V6.5C6.75 4.7 8.2 3.25 10 3.25C11.8 3.25 13.25 4.7 13.25 6.5V8.75"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function EyeToggleIcon({ open }: { open: boolean }) {
  if (open) {
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4">
        <path
          d="M3 3L17 17M8.4 8.47A2.25 2.25 0 0011.53 11.6M6.1 6.23C4.47 7.25 3.24 8.75 2.5 10C3.83 12.37 6.62 14.5 10 14.5C11.46 14.5 12.8 14.1 13.94 13.45M9.5 5.53C9.67 5.51 9.83 5.5 10 5.5C13.38 5.5 16.17 7.63 17.5 10C17.07 10.77 16.47 11.52 15.73 12.18"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4">
      <path
        d="M2.5 10C3.83 7.63 6.62 5.5 10 5.5C13.38 5.5 16.17 7.63 17.5 10C16.17 12.37 13.38 14.5 10 14.5C6.62 14.5 3.83 12.37 2.5 10Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="10" r="2.25" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

interface AuthInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  inputId: string;
  name: string;
  icon: IconKind;
  errors?: string[];
}

function AuthInput({ label, inputId, name, icon, errors, type = "text", ...rest }: AuthInputProps) {
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === "password";
  const resolvedType = isPassword ? (revealed ? "text" : "password") : type;
  const hasError = Boolean(errors?.length);

  return (
    <div className="group">
      <label
        htmlFor={inputId}
        className={cn(
          "mb-2 block text-xs font-semibold transition-colors",
          hasError ? "text-[#9E2A2B]" : "text-[#1E352D] group-focus-within:text-[#0B875B]",
        )}
      >
        {label}
      </label>

      <div
        className={cn(
          "relative flex h-12 items-center rounded-[11px] border px-3.5 transition-all duration-150",
          hasError
            ? "border-[#D98282] bg-[#FDF3F2]/50 focus-within:border-[#9E2A2B] focus-within:bg-white focus-within:shadow-[0_0_0_3.5px_rgba(158,42,43,0.1)]"
            : "border-[#E1E8E4] bg-[#F9FBFA] hover:border-[#C7D6CE] focus-within:border-[#0E9F6E] focus-within:bg-white focus-within:shadow-[0_0_0_3.5px_rgba(14,159,110,0.12)]",
        )}
      >
        <span className="mr-3 shrink-0 text-[#869690] transition-colors group-focus-within:text-[#0E9F6E]">
          <InputLeadingIcon kind={icon} />
        </span>

        <input
          id={inputId}
          name={name}
          type={resolvedType}
          className={cn(
            "h-full w-full bg-transparent text-sm text-[#172B25] placeholder:text-[#96A49E] outline-none",
            isPassword && "pr-8",
          )}
          {...rest}
        />

        {isPassword && (
          <button
            type="button"
            tabIndex={-1}
            aria-label={revealed ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            onClick={() => setRevealed((v) => !v)}
            className="ml-2 shrink-0 rounded-md p-1 text-[#869690] transition-colors hover:text-[#063F32]"
          >
            <EyeToggleIcon open={revealed} />
          </button>
        )}
      </div>

      <FieldError errors={errors} />
    </div>
  );
}

function AuthSubmitButton({
  children,
  pendingLabel,
}: {
  children: ReactNode;
  pendingLabel: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="press-feedback group flex h-12 w-full items-center justify-center gap-2 rounded-[11px] bg-gradient-to-r from-[#11A370] to-[#088258] px-5 text-sm font-semibold text-white shadow-[0_8px_20px_-6px_rgba(14,159,110,0.5)] transition-all duration-150 hover:from-[#0E9465] hover:to-[#06704B] hover:shadow-[0_10px_24px_-6px_rgba(14,159,110,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E9F6E] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60"
    >
      {pending ? (
        <>
          <span
            aria-hidden="true"
            className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-r-transparent"
          />
          <span>{pendingLabel}</span>
        </>
      ) : (
        <span>{children}</span>
      )}
    </button>
  );
}

const FEATURES = [
  {
    title: "Transaksi Cepat",
    desc: "Proses penjualan dengan mudah dan efisien",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4">
        <path
          d="M11 2.5L4.75 11H10L9 17.5L15.25 9H10L11 2.5Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    title: "Data Aman",
    desc: "Informasi toko Anda terlindungi",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4">
        <path
          d="M10 2.75L15.75 5.1V9.75C15.75 13.45 13.3 16.45 10 17.5C6.7 16.45 4.25 13.45 4.25 9.75V5.1L10 2.75Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M7.75 10L9.35 11.6L12.5 8.4"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    title: "Laporan Lengkap",
    desc: "Pantau perkembangan usaha setiap saat",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4">
        <path
          d="M5.5 14.5V11M10 14.5V6.5M14.5 14.5V8.75"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

function BotanicalCornerFlourish() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 200"
      fill="none"
      className="pointer-events-none absolute -bottom-3 -right-3 z-10 h-44 w-48"
    >
      <path d="M220 40C155 58 112 110 96 200H220V40Z" fill="#E7F5EF" fillOpacity="0.85" />
      <path d="M220 82C175 98 144 138 134 200H220V82Z" fill="#14A873" fillOpacity="0.22" />
      <path
        d="M220 112C186 128 166 158 158 200"
        stroke="#0E9F6E"
        strokeOpacity="0.45"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M126 200C132 160 156 125 194 98"
        stroke="#075B45"
        strokeOpacity="0.35"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function LoginSheetContent({
  onSwitch,
  disabledSwitch,
}: {
  onSwitch: (target: AuthMode, e: MouseEvent<HTMLAnchorElement>) => void;
  disabledSwitch?: boolean;
}) {
  const [state, action] = useActionState(loginAction, initialActionState);

  return (
    <div className="mx-auto w-full max-w-[376px] px-6 py-12 sm:px-0">
      <div className="mb-8 lg:hidden">
        <BrandLogo size="md" textClassName="text-[#172B25]" />
      </div>

      <header className="mb-7">
        <div className="auth-stagger-item auth-stagger-1">
          <div className="mb-4 h-1 w-8 rounded-full bg-[#0E9F6E]" />
          <h1 className="text-[28px] font-bold leading-tight tracking-[-0.025em] text-[#142821] sm:text-[30px]">
            Selamat Datang
          </h1>
        </div>
        <p className="auth-stagger-item auth-stagger-2 mt-2 text-sm leading-relaxed text-[#6F8079]">
          Masuk ke akun Anda untuk melanjutkan ke dashboard Kasir Toko.
        </p>
      </header>

      <form action={action} className="space-y-4">
        <FormMessage message={state.message} />
        <div className="auth-stagger-item auth-stagger-3">
          <AuthInput
            label="Email / Nama Pengguna"
            inputId="login-identifikasi"
            name="identifikasi"
            icon="mail"
            autoComplete="username"
            placeholder="contoh@domain.com"
            required
            errors={state.errors?.identifikasi}
          />
        </div>
        <div className="auth-stagger-item auth-stagger-4">
          <AuthInput
            label="Kata Sandi"
            inputId="login-password"
            name="password"
            type="password"
            icon="lock"
            autoComplete="current-password"
            placeholder="Masukkan kata sandi"
            required
            errors={state.errors?.password}
          />
        </div>
        <div className="auth-stagger-item auth-stagger-5 pt-2">
          <AuthSubmitButton pendingLabel="Memverifikasi...">Masuk</AuthSubmitButton>
        </div>
      </form>

      <p className="auth-stagger-item auth-stagger-6 mt-7 text-center text-xs text-[#6F8079]">
        Belum punya akun?{" "}
        <a
          href="/register"
          aria-disabled={disabledSwitch}
          onClick={(e) => onSwitch("register", e)}
          className="cursor-pointer font-semibold text-[#0C8F63] transition-colors hover:text-[#063F32] hover:underline"
        >
          Daftar sebagai admin
        </a>
      </p>
    </div>
  );
}

function RegisterSheetContent({
  onSwitch,
  disabledSwitch,
}: {
  onSwitch: (target: AuthMode, e: MouseEvent<HTMLAnchorElement>) => void;
  disabledSwitch?: boolean;
}) {
  const [state, action] = useActionState(registerAdminAction, initialActionState);

  return (
    <div className="mx-auto w-full max-w-[376px] px-6 py-12 sm:px-0">
      <div className="mb-8 lg:hidden">
        <BrandLogo size="md" textClassName="text-[#172B25]" />
      </div>

      <header className="mb-7">
        <div className="auth-stagger-item auth-stagger-1">
          <div className="mb-4 h-1 w-8 rounded-full bg-[#0E9F6E]" />
          <h1 className="text-[28px] font-bold leading-tight tracking-[-0.025em] text-[#142821] sm:text-[30px]">
            Daftar Admin
          </h1>
        </div>
        <p className="auth-stagger-item auth-stagger-2 mt-2 text-sm leading-relaxed text-[#6F8079]">
          Buat akun pengelola utama untuk memulai operasional toko baru Anda.
        </p>
      </header>

      <form action={action} className="space-y-4">
        <FormMessage message={state.message} />
        <div className="auth-stagger-item auth-stagger-3">
          <AuthInput
            label="Nama Pengelola"
            inputId="register-name"
            name="name"
            icon="user"
            placeholder="Nama lengkap Anda"
            required
            errors={state.errors?.name}
          />
        </div>
        <div className="auth-stagger-item auth-stagger-4">
          <AuthInput
            label="Email"
            inputId="register-email"
            name="email"
            type="email"
            icon="mail"
            placeholder="contoh@domain.com"
            required
            errors={state.errors?.email}
          />
        </div>
        <div className="auth-stagger-item auth-stagger-5">
          <AuthInput
            label="Kata Sandi"
            inputId="register-password"
            name="password"
            type="password"
            icon="lock"
            minLength={6}
            placeholder="Minimal 6 karakter"
            required
            errors={state.errors?.password}
          />
        </div>
        <div className="auth-stagger-item auth-stagger-5 pt-2">
          <AuthSubmitButton pendingLabel="Mendaftarkan...">Daftar Sekarang</AuthSubmitButton>
        </div>
      </form>

      <p className="auth-stagger-item auth-stagger-6 mt-7 text-center text-xs text-[#6F8079]">
        Sudah punya akun?{" "}
        <a
          href="/login"
          aria-disabled={disabledSwitch}
          onClick={(e) => onSwitch("login", e)}
          className="cursor-pointer font-semibold text-[#0C8F63] transition-colors hover:text-[#063F32] hover:underline"
        >
          Masuk
        </a>
      </p>
    </div>
  );
}

/**
 * Persistent Split-Screen Auth Shell with Particle Dust Disintegration ("Menghilang Jadi Debu")
 * followed by smooth misty materialization of the next form.
 */
export function AuthBookStage() {
  const pathname = usePathname();
  const router = useRouter();
  const initialMode: AuthMode = pathname === "/register" ? "register" : "login";

  const [requestedMode, setRequestedMode] = useState<AuthMode>(initialMode);

  useEffect(() => {
    function handlePopState() {
      const target: AuthMode = window.location.pathname === "/register" ? "register" : "login";
      setRequestedMode(target);
    }
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const handleSwitch = useCallback((target: AuthMode, e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    setRequestedMode((prev) => (prev === target ? prev : target));
  }, []);

  const handleSettled = useCallback(
    (settledMode: AuthMode) => {
      const nextPath = settledMode === "register" ? "/register" : "/login";
      if (typeof window !== "undefined" && window.location.pathname !== nextPath) {
        document.title =
          settledMode === "register" ? "Daftar Admin | Kasir Toko" : "Login | Kasir Toko";
        router.replace(nextPath, { scroll: false });
      }
    },
    [router],
  );

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[1.15fr_0.85fr]">
      {/* Left — Persistent Storefront Photo + Rich Emerald Atmospheric Layer */}
      <section
        aria-label="Identitas Kasir Toko"
        className="relative hidden overflow-hidden bg-[#052E24] lg:flex lg:flex-col lg:justify-between lg:px-14 lg:py-12 xl:px-16 xl:py-14"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center brightness-[1.08] contrast-[1.03]"
          style={{ backgroundImage: "url(/images/toko.jpg)" }}
        />

        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(102deg, rgba(4,39,30,0.92) 0%, rgba(6,63,50,0.78) 44%, rgba(7,91,69,0.44) 100%)",
          }}
        />

        <svg
          aria-hidden="true"
          viewBox="0 0 400 400"
          fill="none"
          className="pointer-events-none absolute -left-10 -top-10 h-64 w-64 opacity-35"
        >
          <path d="M0 0H280L110 210L0 150V0Z" fill="url(#tl-facet)" />
          <defs>
            <linearGradient id="tl-facet" x1="0" y1="0" x2="220" y2="200" gradientUnits="userSpaceOnUse">
              <stop stopColor="#19B880" />
              <stop offset="1" stopColor="#063F32" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>

        <svg
          aria-hidden="true"
          viewBox="0 0 480 220"
          fill="none"
          className="pointer-events-none absolute bottom-0 left-0 h-44 w-96 opacity-30"
        >
          <path d="M0 70L240 220H0V70Z" fill="url(#bl-facet)" />
          <defs>
            <linearGradient id="bl-facet" x1="0" y1="90" x2="220" y2="220" gradientUnits="userSpaceOnUse">
              <stop stopColor="#16B37C" />
              <stop offset="1" stopColor="#063F32" stopOpacity="0.1" />
            </linearGradient>
          </defs>
        </svg>

        <div className="relative z-10 my-auto py-4">
          <BrandLogo size="lg" />

          <p className="mt-4 max-w-[340px] text-[15px] leading-[1.6] text-[#E7F5EF]/88">
            Kelola stok, penjualan, dan keuangan toko Anda dengan lebih mudah.
          </p>

          <ul className="mt-9 space-y-5">
            {FEATURES.map((item) => (
              <li key={item.title} className="flex items-center gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] border border-white/12 bg-[#0A4A3A]/75 text-[#3CE0A6] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xs">
                  {item.icon}
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{item.title}</p>
                  <p className="text-xs text-[#E7F5EF]/70">{item.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10">
          <div className="mb-2.5 h-[3px] w-7 rounded-full bg-[#15B77E]" />
          <p className="text-xs text-[#E7F5EF]/75">
            <strong className="font-semibold text-white">Kasir Toko</strong>
            <span className="mx-1.5 text-[#E7F5EF]/45">•</span>
            <span>Solusi Digital untuk Toko Modern</span>
          </p>
        </div>
      </section>

      {/* Right — Clean White Studio with Particle Dust Disintegration Stage */}
      <main className="relative min-h-screen overflow-hidden bg-white sm:px-12 lg:px-16 xl:px-20">
        <BotanicalCornerFlourish />

        <DustFormStage
          activeKey={requestedMode}
          onTransitionSettled={handleSettled}
          renderContent={(mode, isBusy) =>
            mode === "login" ? (
              <LoginSheetContent onSwitch={handleSwitch} disabledSwitch={isBusy} />
            ) : (
              <RegisterSheetContent onSwitch={handleSwitch} disabledSwitch={isBusy} />
            )
          }
        />
      </main>
    </div>
  );
}

export function LoginForm() {
  return <AuthBookStage />;
}

export function RegisterForm() {
  return <AuthBookStage />;
}

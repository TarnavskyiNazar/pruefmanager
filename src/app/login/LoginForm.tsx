"use client";

import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

import {
    ShieldCheck,
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    LoaderCircle,
    AlertCircle,
    LogIn,
} from "lucide-react";

export default function LoginForm() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (isLoading) return;

        setError("");
        setIsLoading(true);

        try {
            const result = await signIn("credentials", {
                email: email.trim().toLowerCase(),
                password,
                redirect: false,
                redirectTo: "/",
            });

            if (!result || result.error || !result.ok) {
                setError(
                    "Die Anmeldung ist fehlgeschlagen. Bitte überprüfen Sie Ihre Zugangsdaten."
                );
                return;
            }

            router.replace("/");
            router.refresh();
        } catch {
            setError(
                "Die Anmeldung ist derzeit nicht möglich. Bitte versuchen Sie es erneut."
            );
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-gray-900 px-4 py-10 sm:px-6">
            <div className="w-full max-w-md">

                {/* Logo */}
                <div className="mb-8 flex flex-col items-center text-center">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-600 shadow-lg">
                        <ShieldCheck
                            size={36}
                            className="text-white"
                        />
                    </div>

                    <h1 className="text-3xl font-bold text-white">
                        PrüfManager
                    </h1>

                    <p className="mt-2 text-sm text-gray-400">
                        Digitale Prüfverwaltung
                    </p>
                </div>

                {/* Login card */}
                <section className="rounded-2xl bg-white p-6 shadow-2xl sm:p-8">

                    <div className="mb-7">
                        <h2 className="text-2xl font-bold text-gray-900">
                            Willkommen zurück
                        </h2>

                        <p className="mt-2 text-sm text-gray-500">
                            Melden Sie sich an, um Ihre Kunden,
                            Geräte und Prüfungen zu verwalten.
                        </p>
                    </div>

                    {/* Error message */}
                    {error && (
                        <div
                            role="alert"
                            className="mb-5 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3"
                        >
                            <AlertCircle
                                size={20}
                                className="shrink-0 text-red-600"
                            />

                            <p className="text-sm text-red-700">
                                {error}
                            </p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <fieldset
                            disabled={isLoading}
                            className="space-y-5"
                        >
                            {/* Email */}
                            <div>
                                <label
                                    htmlFor="email"
                                    className="mb-2 block text-sm font-medium text-gray-700"
                                >
                                    E-Mail-Adresse
                                </label>

                                <div className="relative">
                                    <Mail
                                        size={19}
                                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                    />

                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        value={email}
                                        onChange={(event) =>
                                            setEmail(event.target.value)
                                        }
                                        placeholder="name@unternehmen.de"
                                        autoComplete="username"
                                        maxLength={254}
                                        required
                                        className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-10 pr-4 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                    />
                                </div>
                            </div>

                            {/* Password */}
                            <div>
                                <label
                                    htmlFor="password"
                                    className="mb-2 block text-sm font-medium text-gray-700"
                                >
                                    Passwort
                                </label>

                                <div className="relative">
                                    <LockKeyhole
                                        size={19}
                                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                    />

                                    <input
                                        id="password"
                                        name="password"
                                        type={
                                            showPassword
                                                ? "text"
                                                : "password"
                                        }
                                        value={password}
                                        onChange={(event) =>
                                            setPassword(event.target.value)
                                        }
                                        placeholder="Ihr Passwort"
                                        autoComplete="current-password"
                                        maxLength={72}
                                        required
                                        className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-10 pr-12 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword(
                                                (previous) => !previous
                                            )
                                        }
                                        aria-label={
                                            showPassword
                                                ? "Passwort ausblenden"
                                                : "Passwort anzeigen"
                                        }
                                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:text-gray-700 focus-visible:outline-2 focus-visible:outline-orange-500"
                                    >
                                        {showPassword ? (
                                            <EyeOff size={19} />
                                        ) : (
                                            <Eye size={19} />
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Submit button */}
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {isLoading ? (
                                    <>
                                        <LoaderCircle
                                            size={19}
                                            className="animate-spin"
                                        />
                                        Anmeldung läuft...
                                    </>
                                ) : (
                                    <>
                                        <LogIn size={19} />
                                        Anmelden
                                    </>
                                )}
                            </button>
                        </fieldset>
                    </form>

                    {/* Security information */}
                    <div className="mt-6 flex items-center justify-center gap-2 border-t border-gray-100 pt-5">
                        <ShieldCheck
                            size={17}
                            className="text-gray-400"
                        />

                        <p className="text-xs text-gray-500">
                            Geschützter Administrationsbereich
                        </p>
                    </div>
                </section>

                {/* Footer */}
                <footer className="mt-8 text-center">
                    <p className="text-xs text-gray-500">
                        © {new Date().getFullYear()} PrüfManager
                    </p>

                    <p className="mt-2 text-xs text-gray-500">
                        Entwickelt von Nazar Tarnavskyi
                    </p>
                </footer>
            </div>
        </main>
    );
}
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/src/lib/supabase";

/**
 * Users land here from the "Forgot your password?" email (via /login, which forwards
 * recovery links). The Supabase client reads the token from the link and creates a
 * temporary session, which is what lets updateUser() change the password.
 */
export default function ResetPasswordPage() {
  const router = useRouter();
  const [status, setStatus] = useState<"checking" | "ready" | "invalid">("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    // The session may already exist, or may arrive a moment later while the
    // client is still processing the link.
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (session) setStatus("ready");
    });
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setStatus("ready");
    });
    const timeout = setTimeout(
      () => setStatus(s => (s === "checking" ? "invalid" : s)),
      4000,
    );
    return () => {
      listener.subscription.unsubscribe();
      clearTimeout(timeout);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    if (password.length < 6) return setMessage("Password must be at least 6 characters.");
    if (password !== confirm) return setMessage("Passwords do not match.");

    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSaving(false);
    if (error) return setMessage(error.message);

    setDone(true);
    setTimeout(() => router.push("/dashboard"), 2000);
  };

  const inputCls =
    "w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-amsa-blue focus:outline-none focus:ring-2 focus:ring-amsa-blue/20";

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 font-ibm">
      <div className="w-full max-w-md rounded-3xl border border-slate-100 bg-white p-8 shadow-sm">
        <h1 className="mb-2 text-2xl font-bold text-slate-900">Reset password</h1>

        {status === "checking" && <p className="text-sm text-slate-500">Checking your reset link…</p>}

        {status === "invalid" && (
          <>
            <p className="mb-6 text-sm text-slate-600">
              This reset link is invalid or has expired. Please request a new one.
            </p>
            <Link href="/login" className="font-semibold text-amsa-blue hover:underline">
              Back to sign in
            </Link>
          </>
        )}

        {status === "ready" && done && (
          <p className="text-sm text-green-700">Password updated! Taking you to the dashboard…</p>
        )}

        {status === "ready" && !done && (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <p className="text-sm text-slate-500">Choose a new password for your account.</p>
            <input
              type="password"
              placeholder="New password"
              autoComplete="new-password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className={inputCls}
              required
            />
            <input
              type="password"
              placeholder="Confirm new password"
              autoComplete="new-password"
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              className={inputCls}
              required
            />
            {message && <p className="text-sm text-red-600">{message}</p>}
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-amsa-blue py-3 font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {saving ? "Saving…" : "Update password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

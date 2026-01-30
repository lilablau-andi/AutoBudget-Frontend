"use client";

import { createClient } from "@/utils/supabase/client";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/ui/logo";
import { buttonVariants } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const supabase = createClient();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    // Check ob bereits eine Session besteht, wenn ja
    // dann in die APP weiterleiten
    const checkUser = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) {
        router.push("/app");
      }
    };
    checkUser();
  }, [supabase.auth, router]);

  // Standard Supabase Register verfahren
  // Supabase handled Authentifizierung
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        throw error;
      }

      console.log("Registration successful:", data.user?.email);
      setSuccess(true);
    } catch (err: any) {
      console.error("Registration error:", err);
      setError(err.message || "Ein Fehler ist aufgetreten");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-sm m-auto">
      <CardHeader>
        <Logo className="pb-4"></Logo>
        <CardTitle>Account erstellen</CardTitle>
        <CardDescription>
          Fülle die Felder aus, um dich zu registrieren.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {success ? (
          <div className="flex flex-col gap-4">
            <div className="text-sm text-green-600 font-medium bg-green-50 p-4 rounded-md">
              Registrierung erfolgreich! Du kannst dich jetzt einloggen.
            </div>
            <Link
              href="/login"
              className={buttonVariants({ className: "w-full" })}
            >
              Zum Login
            </Link>
          </div>
        ) : (
          <form id="register-form" onSubmit={handleRegister}>
            <div className="flex flex-col gap-6">
              <div className="grid gap-2">
                <Label htmlFor="email">E-Mail</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password">Passwort</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              {error && (
                <div className="text-sm text-red-500 font-medium">{error}</div>
              )}
            </div>
          </form>
        )}
      </CardContent>
      <CardFooter className="flex-col gap-2">
        {!success && (
          <>
            <Button
              type="submit"
              className="w-full"
              form="register-form"
              disabled={loading}
            >
              {loading ? "Wird erstellt..." : "Registrieren"}
            </Button>
            <div className="text-sm text-center pt-4">
              <span className="text-accent-foreground">
                Bereits einen Account?{" "}
              </span>
              <Link
                href="/login"
                className={buttonVariants({
                  variant: "outline",
                  className: "w-full",
                })}
              >
                Hier einloggen
              </Link>
            </div>
          </>
        )}
      </CardFooter>
    </Card>
  );
}

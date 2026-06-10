import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authenticateUser, createUserAccount, login, useAuth } from "@/lib/store";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Log in — MyTakeout" }] }),
  component: LoginPage,
});

function LoginPage() {
  const user = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [postcode, setPostcode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [accountType, setAccountType] = useState<"customer" | "restaurant" | "admin">("customer");

  if (user) {
    // Already logged in
    setTimeout(() => navigate({ to: "/" }), 0);
  }

  const handle = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (accountType === "customer" && (!email || !name)) {
      setError("Please enter your name and email before continuing.");
      return;
    }

    if ((accountType === "restaurant" || accountType === "admin") && !email) {
      setError("Please enter your email before continuing.");
      return;
    }

    const normalizedPostcode = postcode.replace(/\s+/g, "").toUpperCase();

    if (accountType === "restaurant") {
      if (!password) {
        setError("Restaurant owners need a password to sign in.");
        return;
      }

      const existing = authenticateUser(email.trim().toLowerCase(), password, "restaurant");
      if (existing) {
        login({ ...existing, postcode: normalizedPostcode, role: "restaurant" });
        navigate({ to: "/restaurant-dashboard" });
        return;
      }

      const created = createUserAccount({
        email: email.trim().toLowerCase(),
        name,
        postcode: normalizedPostcode,
        role: "restaurant",
        password,
        restaurantId: "r1",
      });

      if (!created) {
        setError("That restaurant email is already registered. Please use your password to log in instead.");
        return;
      }

      login({ ...created, postcode: normalizedPostcode, role: "restaurant" });
      navigate({ to: "/restaurant-dashboard" });
      return;
    }

    if (accountType === "admin") {
      if (!password) {
        setError("Admin access requires your password.");
        return;
      }

      const admin = authenticateUser(email.trim().toLowerCase(), password, "admin");
      if (!admin) {
        setError("Admin credentials were not found. Use the owner admin details provided in the setup notes.");
        return;
      }

      login({ ...admin, postcode: normalizedPostcode, role: "admin" });
      navigate({ to: "/admin" });
      return;
    }

    login({
      email: email.trim().toLowerCase(),
      name,
      postcode: normalizedPostcode,
      role: "customer",
    });

    navigate({ to: "/" });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="mx-auto flex min-h-[calc(100vh-200px)] max-w-md items-center px-4 py-12 sm:px-6">
        <div className="w-full rounded-2xl border border-border bg-card p-8 shadow-sm">
          <h1 className="text-2xl font-bold">Choose how you want to sign in</h1>
          <p className="mt-1 text-sm text-muted-foreground">Pick whether you are signing in as a customer or as a restaurant partner.</p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Button
              type="button"
              variant={accountType === "customer" ? "default" : "outline"}
              className="h-auto w-full min-h-22 items-start justify-start rounded-xl border p-4 text-left whitespace-normal"
              onClick={() => setAccountType("customer")}
            >
              <span>
                <span className="block text-sm font-semibold">Customer login</span>
                <span className="mt-1 block text-xs text-muted-foreground">Browse restaurants and save your area.</span>
              </span>
            </Button>
            <Button
              type="button"
              variant={accountType === "restaurant" ? "default" : "outline"}
              className="h-auto w-full min-h-22 items-start justify-start rounded-xl border p-4 text-left whitespace-normal"
              onClick={() => setAccountType("restaurant")}
            >
              <span>
                <span className="block text-sm font-semibold">Restaurant login</span>
                <span className="mt-1 block text-xs text-muted-foreground">Manage your restaurant presence and updates.</span>
              </span>
            </Button>
            <Button
              type="button"
              variant={accountType === "admin" ? "default" : "outline"}
              className="h-auto w-full min-h-22 items-start justify-start rounded-xl border p-4 text-left whitespace-normal"
              onClick={() => setAccountType("admin")}
            >
              <span>
                <span className="block text-sm font-semibold">Owner / admin</span>
                <span className="mt-1 block text-xs text-muted-foreground">Open the master control panel for owners and admins.</span>
              </span>
            </Button>
          </div>

          <form onSubmit={handle} className="mt-6 space-y-4">
            {accountType === "customer" && (
              <>
                <div>
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Smith" required />
                </div>
                <div>
                  <Label htmlFor="postcode">Postcode area</Label>
                  <Input id="postcode" value={postcode} onChange={(e) => setPostcode(e.target.value)} placeholder="e.g. SW3" />
                  <p className="mt-1 text-xs text-muted-foreground">Just the outward code — we'll show restaurants in your area.</p>
                </div>
              </>
            )}
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
            </div>
            {(accountType === "restaurant" || accountType === "admin") && (
              <div>
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={accountType === "restaurant" ? "Create or enter your restaurant password" : "Enter your admin password"} required />
              </div>
            )}
            {error ? <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">{error}</p> : null}
            <p className="text-sm text-muted-foreground">
              {accountType === "customer"
                ? "You’re signing in as a customer."
                : accountType === "restaurant"
                  ? "You’re signing in as a restaurant partner."
                  : "You’re opening the owner/admin control area."}
            </p>
            <Button type="submit" className="w-full bg-brand text-brand-foreground hover:bg-brand/90">
              Continue as {accountType === "customer" ? "customer" : "restaurant"}
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              Demo only — no password required.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

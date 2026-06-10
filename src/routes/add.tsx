import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Header } from "@/components/Header";
import { RestaurantMap } from "@/components/RestaurantMap";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addRestaurant, useAuth } from "@/lib/store";

export const Route = createFileRoute("/add")({
  head: () => ({ meta: [{ title: "Add a restaurant — MyTakeout" }] }),
  component: AddPage,
});

const CUISINES = ["Italian", "Indian", "Chinese", "Japanese", "British", "Spanish", "Thai", "Mexican", "American", "Turkish", "Greek", "Other"];

function AddPage() {
  const navigate = useNavigate();
  const user = useAuth();
  const [isSending, setIsSending] = useState(false);
  const [name, setName] = useState("");
  const [cuisine, setCuisine] = useState("Italian");
  const [address, setAddress] = useState("");
  const [postcode, setPostcode] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [pos, setPos] = useState<{ lat: number; lng: number } | null>(null);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!pos) {
      setError("Click on the map to drop a pin for your restaurant.");
      return;
    }

    const rawWebsite = website.trim();
    const normalizedWebsite = rawWebsite
      ? /^https?:\/\//i.test(rawWebsite) ? rawWebsite : `https://${rawWebsite.replace(/^\/+/, "")}`
      : "";

    const restaurant = addRestaurant({
      name: name.trim(),
      cuisine,
      address,
      postcode: postcode.replace(/\s+/g, "").toUpperCase(),
      imageUrl: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop",
      website: normalizedWebsite || undefined,
      needsWebsite: rawWebsite.length === 0,
      contactMobile: mobile.trim() || undefined,
      contactEmail: email.trim() || undefined,
      lat: pos.lat,
      lng: pos.lng,
    });

    setIsSending(true);

    try {
      await fetch("/api/public/restaurant-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId: restaurant.id,
          name: restaurant.name,
          cuisine: restaurant.cuisine,
          address: restaurant.address,
          postcode: restaurant.postcode,
          mobile: restaurant.contactMobile ?? mobile.trim(),
          email: restaurant.contactEmail ?? email.trim(),
          website: restaurant.website ?? "",
          lat: restaurant.lat,
          lng: restaurant.lng,
        }),
      }).catch((err) => {
        console.warn("Signup email dispatch failed in the browser", err);
      });
    } finally {
      setIsSending(false);
      navigate({ to: "/welcome/$id", params: { id: restaurant.id } });
    }
  };
  void user;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">← Back to home</Link>
        <h1 className="mt-2 text-3xl font-bold">Add a restaurant</h1>
        <p className="mt-1 text-muted-foreground">Fill in the details and drop a pin on the map.</p>

        <form onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-2">
          <div className="space-y-5">
            <div>
              <Label htmlFor="name">Restaurant name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div>
              <Label htmlFor="cuisine">Cuisine type</Label>
              <select
                id="cuisine"
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {CUISINES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <Label htmlFor="address">Address</Label>
              <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="123 High St, London" required />
            </div>
            <div>
              <Label htmlFor="postcode">Postcode area</Label>
              <Input id="postcode" value={postcode} onChange={(e) => setPostcode(e.target.value)} placeholder="e.g. SW3" required />
            </div>
            <div>
              <Label htmlFor="mobile">Mobile number</Label>
              <Input id="mobile" type="tel" inputMode="tel" value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="e.g. 07700 900123" required />
            </div>
            <div>
              <Label htmlFor="email">Email address</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@yourrestaurant.co.uk" required />
            </div>
            <div>
              <Label htmlFor="website">Current website URL</Label>
              <Input id="website" type="text" inputMode="url" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="www.yourrestaurant.co.uk" />
              <p className="mt-1 text-xs text-muted-foreground">Just www. is fine — we'll handle the rest. Leave blank if you don't have one and we'll know you need a website built.</p>
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button
              type="submit"
              size="lg"
              disabled={isSending}
              className="w-full bg-brand text-brand-foreground hover:bg-brand/90"
            >
              {isSending ? "Sending…" : "Add restaurant"}
            </Button>
          </div>

          <div>
            <Label>Pin your location on the map</Label>
            <div className="mt-2">
              <RestaurantMap
                restaurants={[]}
                height={500}
                onPick={(lat, lng) => { setPos({ lat, lng }); setError(""); }}
                pickedLatLng={pos}
              />
            </div>
            {pos && (
              <p className="mt-2 text-sm text-muted-foreground">
                Pinned at {pos.lat.toFixed(4)}, {pos.lng.toFixed(4)}
              </p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

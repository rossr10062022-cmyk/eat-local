import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Search, MapPin, Plus, ArrowRight } from "lucide-react";
import { Header } from "@/components/Header";
import { StarRating } from "@/components/StarRating";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRestaurants, useAuth, updatePostcode, normalizePostcode, avgRating } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MyTakeout — Order from local restaurants" },
      { name: "description", content: "Discover and order from local takeaways across the UK." },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const restaurants = useRestaurants();
  const user = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [postcode, setPostcode] = useState("");

  useEffect(() => {
    if (user?.postcode) setPostcode(user.postcode);
  }, [user?.postcode]);

  const activePostcode = user ? normalizePostcode(postcode) : "";

  const filtered = useMemo(() => {
    let list = restaurants;
    if (activePostcode) {
      list = list.filter((r) => r.postcode.toUpperCase().startsWith(activePostcode.slice(0, 2)));
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (r) => r.name.toLowerCase().includes(q) || r.cuisine.toLowerCase().includes(q),
      );
    }
    return list;
  }, [restaurants, query, activePostcode]);

  const handleApplyPostcode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { navigate({ to: "/login" }); return; }
    updatePostcode(normalizePostcode(postcode));
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero */}
      <section className="relative overflow-hidden bg-navy text-navy-foreground">
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: "radial-gradient(circle at 20% 30%, #EF9F27 0, transparent 40%), radial-gradient(circle at 80% 70%, #EF9F27 0, transparent 35%)",
        }} />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
            Your favourite takeaways,<br />delivered to your door.
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-navy-foreground/80">
            Enter your postcode to find restaurants near you.
          </p>

          <form onSubmit={handleApplyPostcode} className="mt-8 flex max-w-xl flex-col gap-3 rounded-2xl bg-background p-3 shadow-2xl sm:flex-row">
            <div className="flex flex-1 items-center gap-2 rounded-xl bg-muted px-4">
              <MapPin className="size-5 text-brand" />
              <input
                value={postcode}
                onChange={(e) => setPostcode(e.target.value)}
                placeholder={user ? "Enter postcode (e.g. SW3, E1)" : "Log in to enter your postcode"}
                className="w-full bg-transparent py-3 text-foreground outline-none placeholder:text-muted-foreground"
              />
            </div>
            <Button type="submit" size="lg" className="bg-brand text-brand-foreground hover:bg-brand/90">
              Find food
            </Button>
          </form>

          {!user && (
            <p className="mt-3 text-sm text-navy-foreground/70">
              <Link to="/login" className="font-semibold text-brand underline-offset-4 hover:underline">Log in</Link> to save your postcode and start ordering.
            </p>
          )}
        </div>
      </section>

      {/* Search + add */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-bold">
              {activePostcode ? `Restaurants near ${activePostcode}` : "All restaurants"}
            </h2>
            <p className="text-sm text-muted-foreground">{filtered.length} {filtered.length === 1 ? "place" : "places"} to explore</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name or cuisine"
                className="h-11 w-full pl-9 sm:w-72"
              />
            </div>
            <Button asChild className="h-11 bg-brand text-brand-foreground hover:bg-brand/90">
              <Link to="/add"><Plus className="mr-1 size-4" /> Add a restaurant</Link>
            </Button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-10 rounded-2xl border-2 border-dashed border-border bg-card p-12 text-center">
            <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-accent">
              <MapPin className="size-7 text-brand" />
            </div>
            <h3 className="text-xl font-semibold">Coming soon to your area</h3>
            <p className="mt-2 text-muted-foreground">
              {activePostcode
                ? `We don't have restaurants in ${activePostcode} just yet — but we're expanding fast!`
                : "Try a different search."}
            </p>
            {activePostcode && (
              <Button asChild variant="outline" className="mt-6">
                <Link to="/add">Add a restaurant in your area</Link>
              </Button>
            )}
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((r) => (
              <RestaurantCard key={r.id} r={r} />
            ))}
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
}

function RestaurantCard({ r }: { r: ReturnType<typeof useRestaurants>[number] }) {
  const rating = avgRating(r);
  return (
    <Link
      to="/restaurant/$id"
      params={{ id: r.id }}
      className="group overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="relative aspect-4/3 overflow-hidden bg-muted">
        <img
          src={r.imageUrl}
          alt={r.name}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <span className="absolute left-3 top-3 rounded-full bg-background/95 px-3 py-1 text-xs font-semibold text-navy">
          {r.cuisine}
        </span>
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-bold leading-tight">{r.name}</h3>
          <ArrowRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-brand" />
        </div>
        <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="size-3.5" /> {r.address}
        </p>
        <div className="mt-3 flex items-center gap-2">
          <StarRating value={rating} />
          <span className="text-sm font-medium text-foreground">
            {rating ? rating.toFixed(1) : "New"}
          </span>
          <span className="text-xs text-muted-foreground">({r.reviews.length})</span>
        </div>
      </div>
    </Link>
  );
}

function Footer() {
  return (
    <footer className="mt-12 border-t border-border bg-navy py-8 text-navy-foreground">
      <div className="mx-auto max-w-7xl px-4 text-center text-sm sm:px-6">
        <p>© {new Date().getFullYear()} MyTakeout. Hungry? We've got you.</p>
      </div>
    </footer>
  );
}

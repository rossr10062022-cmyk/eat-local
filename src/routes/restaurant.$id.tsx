import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { MapPin, ArrowLeft } from "lucide-react";
import { Header } from "@/components/Header";
import { RestaurantMap } from "@/components/RestaurantMap";
import { StarRating, StarPicker } from "@/components/StarRating";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRestaurant, addReview, avgRating, useAuth } from "@/lib/store";

export const Route = createFileRoute("/restaurant/$id")({
  head: () => ({ meta: [{ title: "Restaurant — MyTakeout" }] }),
  component: RestaurantPage,
  notFoundComponent: NotFound,
});

function NotFound() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="text-3xl font-bold">Restaurant not found</h1>
        <Link to="/" className="mt-4 inline-block text-brand hover:underline">← Back home</Link>
      </div>
    </div>
  );
}

const SAMPLE_MENU = [
  { name: "Signature Dish", price: "£14.50", desc: "House special, made fresh daily." },
  { name: "Starter Platter", price: "£8.95", desc: "A selection of small plates to share." },
  { name: "Side Salad", price: "£4.50", desc: "Crisp seasonal greens." },
  { name: "Dessert of the Day", price: "£6.50", desc: "Ask your server." },
];

function RestaurantPage() {
  const { id } = Route.useParams();
  const r = useRestaurant(id);
  const user = useAuth();
  const navigate = useNavigate();
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [author, setAuthor] = useState("");

  if (!r) return <NotFound />;

  const avg = avgRating(r);

  const submitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { navigate({ to: "/login" }); return; }
    if (!text.trim()) return;
    addReview(r.id, { author: author || user.name, rating, text: text.trim() });
    setText(""); setRating(5); setAuthor("");
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero */}
      <div className="relative h-72 w-full overflow-hidden bg-muted sm:h-96">
        <img src={r.imageUrl} alt={r.name} className="size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-4 pb-6 text-navy-foreground sm:px-6">
          <Link to="/" className="mb-3 inline-flex items-center gap-1 text-sm text-navy-foreground/80 hover:text-navy-foreground">
            <ArrowLeft className="size-4" /> Back
          </Link>
          <span className="inline-block rounded-full bg-brand px-3 py-1 text-xs font-semibold text-brand-foreground">{r.cuisine}</span>
          <h1 className="mt-2 text-4xl font-bold sm:text-5xl">{r.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-4 text-sm">
            <span className="flex items-center gap-1.5"><MapPin className="size-4" /> {r.address}</span>
            <span className="flex items-center gap-2">
              <StarRating value={avg} />
              <span>{avg ? `${avg.toFixed(1)} (${r.reviews.length} reviews)` : "No reviews yet"}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {/* Menu */}
          <section>
            <h2 className="text-2xl font-bold">Menu</h2>
            <div className="mt-4 divide-y divide-border rounded-2xl border border-border bg-card">
              {SAMPLE_MENU.map((m) => (
                <div key={m.name} className="flex items-start justify-between gap-4 p-5">
                  <div>
                    <h3 className="font-semibold">{m.name}</h3>
                    <p className="text-sm text-muted-foreground">{m.desc}</p>
                  </div>
                  <span className="font-bold text-brand">{m.price}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Reviews */}
          <section className="mt-10">
            <div className="flex items-baseline justify-between">
              <h2 className="text-2xl font-bold">Reviews</h2>
              {avg > 0 && (
                <div className="flex items-center gap-2 text-sm">
                  <StarRating value={avg} />
                  <span className="font-semibold">{avg.toFixed(1)}</span>
                  <span className="text-muted-foreground">({r.reviews.length})</span>
                </div>
              )}
            </div>

            <form onSubmit={submitReview} className="mt-4 rounded-2xl border border-border bg-card p-6">
              <h3 className="font-semibold">Leave a review</h3>
              {!user && (
                <p className="mt-1 text-sm text-muted-foreground">
                  <Link to="/login" className="font-medium text-brand hover:underline">Log in</Link> to share your thoughts.
                </p>
              )}
              <div className="mt-4 space-y-4">
                <div>
                  <Label>Your rating</Label>
                  <div className="mt-1"><StarPicker value={rating} onChange={setRating} /></div>
                </div>
                <div>
                  <Label htmlFor="author">Display name (optional)</Label>
                  <Input id="author" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder={user?.name || "Anonymous"} />
                </div>
                <div>
                  <Label htmlFor="review">Your review</Label>
                  <Textarea id="review" value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder="What did you think?" required />
                </div>
                <Button type="submit" className="bg-brand text-brand-foreground hover:bg-brand/90">Post review</Button>
              </div>
            </form>

            <div className="mt-6 space-y-4">
              {r.reviews.length === 0 ? (
                <p className="text-center text-muted-foreground">Be the first to review!</p>
              ) : (
                r.reviews.map((rv) => (
                  <div key={rv.id} className="rounded-2xl border border-border bg-card p-5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex size-9 items-center justify-center rounded-full bg-navy text-sm font-bold text-navy-foreground">
                          {rv.author.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold">{rv.author}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(rv.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                          </p>
                        </div>
                      </div>
                      <StarRating value={rv.rating} />
                    </div>
                    <p className="mt-3 text-sm text-foreground/90">{rv.text}</p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="font-semibold">Location</h3>
            <div className="mt-3">
              <RestaurantMap restaurants={[r]} height={260} />
            </div>
            <p className="mt-3 flex items-start gap-2 text-sm text-muted-foreground">
              <MapPin className="mt-0.5 size-4 shrink-0 text-brand" />
              {r.address}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth, useRestaurants, updateRestaurant, type Restaurant } from "@/lib/store";

export const Route = createFileRoute("/restaurant-dashboard")({
  head: () => ({ meta: [{ title: "Restaurant dashboard — MyTakeout" }] }),
  component: RestaurantDashboardPage,
});

function RestaurantDashboardPage() {
  const user = useAuth();
  const navigate = useNavigate();
  const restaurants = useRestaurants();
  const [selectedRestaurantId, setSelectedRestaurantId] = useState("");
  const [name, setName] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [address, setAddress] = useState("");
  const [postcode, setPostcode] = useState("");
  const [website, setWebsite] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMobile, setContactMobile] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [menuPreview, setMenuPreview] = useState("");
  const [message, setMessage] = useState("");

  const restaurant = useMemo(() => {
    const candidate = restaurants.find((item) => item.id === (selectedRestaurantId || user?.restaurantId));
    return candidate ?? restaurants[0];
  }, [restaurants, selectedRestaurantId, user?.restaurantId]);

  useEffect(() => {
    if (!user) {
      navigate({ to: "/login" });
      return;
    }
    if (user.role !== "restaurant" && user.role !== "admin") {
      navigate({ to: "/" });
      return;
    }
  }, [navigate, user]);

  useEffect(() => {
    if (restaurant) {
      setSelectedRestaurantId(restaurant.id);
      setName(restaurant.name);
      setCuisine(restaurant.cuisine);
      setAddress(restaurant.address);
      setPostcode(restaurant.postcode);
      setWebsite(restaurant.website ?? "");
      setContactEmail(restaurant.contactEmail ?? user?.email ?? "");
      setContactMobile(restaurant.contactMobile ?? "");
      setImagePreview(restaurant.imageUrl || "");
      setMenuPreview(restaurant.menuUrl || "");
    }
  }, [restaurant, user?.email]);

  if (!user || (user.role !== "restaurant" && user.role !== "admin")) {
    return null;
  }

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      setImagePreview(result);
      setMessage("Food image ready to save.");
    };
    reader.readAsDataURL(file);
  };

  const handleMenuUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      setMenuPreview(result);
      setMessage("Menu upload ready to save.");
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    if (!restaurant) return;

    updateRestaurant(restaurant.id, {
      name,
      cuisine,
      address,
      postcode: postcode.toUpperCase(),
      website,
      contactEmail,
      contactMobile,
      imageUrl: imagePreview || restaurant.imageUrl,
      menuUrl: menuPreview || restaurant.menuUrl,
    });

    setMessage("Restaurant profile updated successfully.");
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
        <section className="rounded-3xl border border-border bg-card p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand">Restaurant owner area</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">Manage your restaurant</h1>
          <p className="mt-3 max-w-3xl text-muted-foreground">Update your listing, upload food images, and attach a menu for guests to view.</p>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <article className="rounded-3xl border border-border bg-card p-6 shadow-sm">
            <form onSubmit={handleSave} className="space-y-4">
              {user.role === "admin" && (
                <div>
                  <Label htmlFor="restaurant">Restaurant to manage</Label>
                  <select
                    id="restaurant"
                    value={selectedRestaurantId}
                    onChange={(event) => setSelectedRestaurantId(event.target.value)}
                    className="mt-1 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none ring-0"
                  >
                    {restaurants.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                  </select>
                </div>
              )}

              <div>
                <Label htmlFor="name">Restaurant name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="cuisine">Cuisine</Label>
                <Input id="cuisine" value={cuisine} onChange={(e) => setCuisine(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="address">Address</Label>
                <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="postcode">Postcode</Label>
                <Input id="postcode" value={postcode} onChange={(e) => setPostcode(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="website">Website</Label>
                <Input id="website" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://yourrestaurant.co.uk" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="contactEmail">Contact email</Label>
                  <Input id="contactEmail" type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="contactMobile">Contact mobile</Label>
                  <Input id="contactMobile" value={contactMobile} onChange={(e) => setContactMobile(e.target.value)} />
                </div>
              </div>

              <div className="rounded-2xl border border-dashed border-border bg-muted/30 p-4 text-sm text-muted-foreground">
                Upload your food image and menu PDF/image here. The files will be attached to the restaurant profile on this page.
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="rounded-2xl border border-border bg-background p-4">
                  <span className="text-sm font-semibold">Upload food image</span>
                  <Input type="file" accept="image/*" className="mt-3" onChange={handleImageUpload} />
                </label>
                <label className="rounded-2xl border border-border bg-background p-4">
                  <span className="text-sm font-semibold">Upload menu</span>
                  <Input type="file" accept="image/*,.pdf" className="mt-3" onChange={handleMenuUpload} />
                </label>
              </div>

              <Button type="submit" className="w-full bg-brand text-brand-foreground hover:bg-brand/90">Save restaurant profile</Button>
              {message ? <p className="text-sm text-brand">{message}</p> : null}
            </form>
          </article>

          <article className="rounded-3xl border border-border bg-card p-6 shadow-sm space-y-4">
            <div>
              <h2 className="text-xl font-semibold">Current preview</h2>
              <p className="text-sm text-muted-foreground">This shows the restaurant details the guests will see.</p>
            </div>
            {restaurant && (
              <div className="space-y-4">
                <div className="overflow-hidden rounded-2xl border border-border bg-muted/30">
                  <img src={imagePreview || restaurant.imageUrl} alt={restaurant.name} className="h-48 w-full object-cover" />
                </div>
                <div>
                  <p className="text-sm text-brand">{restaurant.cuisine}</p>
                  <h3 className="text-2xl font-bold">{restaurant.name}</h3>
                  <p className="text-sm text-muted-foreground">{restaurant.address}</p>
                  <p className="mt-1 text-sm text-muted-foreground">Postcode: {restaurant.postcode}</p>
                </div>
                <div className="rounded-2xl border border-border bg-muted/30 p-4 text-sm text-muted-foreground">
                  {menuPreview ? (
                    <a href={menuPreview} target="_blank" rel="noreferrer" className="font-semibold text-brand underline-offset-4 hover:underline">Open uploaded menu</a>
                  ) : (
                    <span>No menu uploaded yet.</span>
                  )}
                </div>
              </div>
            )}
          </article>
        </section>
      </main>
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { RestaurantMap } from "@/components/RestaurantMap";
import { useRestaurants } from "@/lib/store";

export const Route = createFileRoute("/map")({
  head: () => ({ meta: [{ title: "Restaurant map — MyTakeout" }] }),
  component: MapPage,
});

function MapPage() {
  const restaurants = useRestaurants();
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <h1 className="text-3xl font-bold">Restaurants across the UK</h1>
        <p className="mt-1 text-muted-foreground">Click any pin to view the restaurant page.</p>
        <div className="mt-6">
          <RestaurantMap restaurants={restaurants} height={600} />
        </div>
      </div>
    </div>
  );
}

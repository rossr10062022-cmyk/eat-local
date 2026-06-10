import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import type { Restaurant } from "@/lib/store";

export function RestaurantMap({
  restaurants,
  height = 480,
  onPick,
  pickedLatLng,
}: {
  restaurants: Restaurant[];
  height?: number;
  onPick?: (lat: number, lng: number) => void;
  pickedLatLng?: { lat: number; lng: number } | null;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const pickRef = useRef<any>(null);
  const LRef = useRef<any>(null);
  const iconRef = useRef<any>(null);
  const [ready, setReady] = useState(false);
  const navigate = useNavigate();
  // Capture latest onPick in a ref so we don't rebuild the map when it changes
  const onPickRef = useRef(onPick);
  useEffect(() => { onPickRef.current = onPick; }, [onPick]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !ref.current || mapRef.current) return;
      LRef.current = L;
      iconRef.current = L.divIcon({
        className: "",
        html: `<div style="width:32px;height:40px;position:relative;">
          <div style="position:absolute;inset:0;background:#EF9F27;border:3px solid white;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 4px 10px rgba(0,0,0,0.25);"></div>
          <div style="position:absolute;top:8px;left:8px;width:16px;height:16px;background:white;border-radius:50%;"></div>
        </div>`,
        iconSize: [32, 40],
        iconAnchor: [16, 40],
      });
      const map = L.map(ref.current, { scrollWheelZoom: true }).setView([54.5, -3], 6);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);
      map.on("click", (e: any) => onPickRef.current?.(e.latlng.lat, e.latlng.lng));
      mapRef.current = map;
      setReady(true);
    })();
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const L = LRef.current;
    if (!map || !L || !ready) return;
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = restaurants.map((r) => {
      const m = L.marker([r.lat, r.lng], { icon: iconRef.current }).addTo(map);
      m.bindPopup(
        `<div style="font-family:inherit;min-width:160px">
          <div style="font-weight:600;margin-bottom:4px">${r.name}</div>
          <div style="color:#666;font-size:12px;margin-bottom:6px">${r.cuisine}</div>
          <button data-rid="${r.id}" style="background:none;border:none;padding:0;color:#EF9F27;font-weight:600;font-size:13px;cursor:pointer">View menu →</button>
        </div>`,
      );
      m.on("popupopen", () => {
        setTimeout(() => {
          const btn = document.querySelector(`button[data-rid="${r.id}"]`);
          btn?.addEventListener("click", () => navigate({ to: "/restaurant/$id", params: { id: r.id } }));
        }, 0);
      });
      return m;
    });
  }, [restaurants, ready, navigate]);

  useEffect(() => {
    const map = mapRef.current;
    const L = LRef.current;
    if (!map || !L || !ready) return;
    if (pickRef.current) { pickRef.current.remove(); pickRef.current = null; }
    if (pickedLatLng) {
      pickRef.current = L.marker([pickedLatLng.lat, pickedLatLng.lng], { icon: iconRef.current }).addTo(map);
    }
  }, [pickedLatLng, ready]);

  return <div ref={ref} style={{ height }} className="w-full overflow-hidden rounded-xl border border-border bg-muted" />;
}

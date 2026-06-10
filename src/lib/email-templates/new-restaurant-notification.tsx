import type { ReactElement } from "react";

export type NewRestaurantNotificationData = {
  restaurant: {
    name: string;
    cuisine: string;
    address: string;
    postcode: string;
    contactMobile?: string;
    contactEmail?: string;
    website?: string;
    lat: number;
    lng: number;
  };
  recipientName?: string;
};

export function NewRestaurantNotificationTemplate({ restaurant, recipientName }: NewRestaurantNotificationData): ReactElement {
  return (
    <div style={{ fontFamily: "Arial, sans-serif", color: "#14213d", lineHeight: 1.5 }}>
      <h2 style={{ marginBottom: 8, color: "#0f172a" }}>New restaurant signup received</h2>
      <p style={{ marginTop: 0, color: "#334155" }}>
        {recipientName ? `Hi ${recipientName},` : "Hi team,"} a restaurant has submitted its details through MyTakeout.
      </p>
      <ul style={{ paddingLeft: 18, color: "#0f172a" }}>
        <li><strong>Restaurant:</strong> {restaurant.name}</li>
        <li><strong>Cuisine:</strong> {restaurant.cuisine}</li>
        <li><strong>Address:</strong> {restaurant.address}</li>
        <li><strong>Postcode:</strong> {restaurant.postcode}</li>
        <li><strong>Mobile:</strong> {restaurant.contactMobile ?? "Not provided"}</li>
        <li><strong>Email:</strong> {restaurant.contactEmail ?? "Not provided"}</li>
        <li><strong>Website:</strong> {restaurant.website ?? "Needs website built"}</li>
        <li><strong>Location:</strong> {restaurant.lat.toFixed(5)}, {restaurant.lng.toFixed(5)}</li>
      </ul>
      <p style={{ color: "#334155" }}>Please review the application, confirm the package, and follow up with the restaurant owner.</p>
    </div>
  );
}

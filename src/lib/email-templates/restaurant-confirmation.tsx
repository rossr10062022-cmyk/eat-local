import type { ReactElement } from "react";

export type RestaurantConfirmationData = {
  restaurant: {
    name: string;
    cuisine: string;
    address: string;
    postcode: string;
    contactEmail?: string;
    contactMobile?: string;
  };
  recipientName?: string;
  monthlyPrice?: number;
};

export function RestaurantConfirmationTemplate({ restaurant, recipientName, monthlyPrice = 99 }: RestaurantConfirmationData): ReactElement {
  return (
    <div style={{ fontFamily: "Arial, sans-serif", color: "#14213d", lineHeight: 1.5 }}>
      <h2 style={{ marginBottom: 8, color: "#0f172a" }}>Thanks for choosing MyTakeout</h2>
      <p style={{ marginTop: 0, color: "#334155" }}>
        {recipientName ? `Hi ${recipientName},` : "Hi there,"} your request has been received and our team will review it shortly.
      </p>
      <p style={{ color: "#334155" }}>
        We&apos;ve recorded the details for <strong>{restaurant.name}</strong> and a member of our team will make contact with the next steps.
      </p>
      <ul style={{ paddingLeft: 18, color: "#0f172a" }}>
        <li><strong>Restaurant:</strong> {restaurant.name}</li>
        <li><strong>Cuisine:</strong> {restaurant.cuisine}</li>
        <li><strong>Address:</strong> {restaurant.address}</li>
        <li><strong>Postcode:</strong> {restaurant.postcode}</li>
        <li><strong>Email:</strong> {restaurant.contactEmail ?? "Not provided"}</li>
        <li><strong>Mobile:</strong> {restaurant.contactMobile ?? "Not provided"}</li>
      </ul>
      <p style={{ color: "#334155" }}>
        Your current package is <strong>£{monthlyPrice}/month</strong>, with no hidden fees beyond your payment processor&apos;s standard charges.
      </p>
    </div>
  );
}

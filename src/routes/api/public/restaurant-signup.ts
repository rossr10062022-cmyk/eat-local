import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { renderEmailTemplate } from "@/lib/email-templates/registry";

const restaurantSignupSchema = z.object({
  restaurantId: z.string().optional(),
  name: z.string().trim().min(1, "Restaurant name is required").max(200),
  cuisine: z.string().trim().min(1, "Cuisine is required"),
  address: z.string().trim().min(1, "Address is required").max(500),
  postcode: z.string().trim().min(1, "Postcode is required").max(10),
  mobile: z.string().trim().min(1, "Mobile number is required").max(30),
  email: z.string().trim().email("A valid email address is required"),
  website: z.string().trim().optional().or(z.literal("")),
  lat: z.number().finite(),
  lng: z.number().finite(),
});

const INTERNAL_RECIPIENTS = ["trevor.venn@edenonegroup.co.uk", "ross@edenonegroup.co.uk"];

function getServiceRoleToken() {
  return (
    process.env.LOVABLE_API_KEY ||
    process.env.LOVABLE_EMAIL_KEY ||
    process.env.LOVABLE_TOKEN ||
    process.env.VITE_LOVABLE_API_KEY ||
    ""
  );
}

async function sendTransactionalEmail(request: Request, payload: Record<string, unknown>) {
  const token = getServiceRoleToken();
  if (!token) {
    console.warn("Lovable email service is not configured in this environment; skipping email send.");
    return;
  }

  const endpoint = new URL("/lovable/email/transactional/send", request.url).toString();

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${token}`,
        "x-lovable-service-role": "true",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.warn("Email send failed", response.status, errorText);
    }
  } catch (error) {
    console.warn("Email send request failed", error);
  }
}

export const Route = createFileRoute("/api/public/restaurant-signup")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const rawBody = await request.json();
          const data = restaurantSignupSchema.parse(rawBody);

          const restaurant = {
            name: data.name,
            cuisine: data.cuisine,
            address: data.address,
            postcode: data.postcode,
            contactMobile: data.mobile,
            contactEmail: data.email,
            website: data.website || undefined,
            lat: data.lat,
            lng: data.lng,
          };

          const internalEmail = renderEmailTemplate("new-restaurant-notification", {
            restaurant,
            recipientName: "MyTakeout team",
          });
          const confirmationEmail = renderEmailTemplate("restaurant-confirmation", {
            restaurant,
            recipientName: data.name,
            monthlyPrice: 99,
          });

          const idempotencyBase = `${data.restaurantId ?? "restaurant-signup"}-${Date.now()}`;
          await Promise.allSettled([
            sendTransactionalEmail(request, {
              to: INTERNAL_RECIPIENTS,
              subject: `New restaurant signup: ${data.name}`,
              html: internalEmail.html,
              text: internalEmail.text,
              tags: ["restaurant-signup", "internal"],
              idempotencyKey: `${idempotencyBase}-internal`,
            }),
            sendTransactionalEmail(request, {
              to: [data.email],
              subject: "Your MyTakeout restaurant request has been received",
              html: confirmationEmail.html,
              text: confirmationEmail.text,
              tags: ["restaurant-signup", "confirmation"],
              idempotencyKey: `${idempotencyBase}-confirmation`,
            }),
          ]);

          return Response.json({ ok: true });
        } catch (error) {
          if (error instanceof z.ZodError) {
            return Response.json({ ok: false, error: error.flatten() }, { status: 400 });
          }

          console.error("restaurant-signup route failed", error);
          return Response.json({ ok: true }, { status: 200 });
        }
      },
    },
  },
});

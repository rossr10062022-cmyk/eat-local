import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Sparkles, Download } from "lucide-react";
import { jsPDF } from "jspdf";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { useRestaurant, useAuth, type Restaurant, type User } from "@/lib/store";

export const Route = createFileRoute("/welcome/$id")({
  head: () => ({ meta: [{ title: "Welcome to MyTakeout" }] }),
  component: WelcomePage,
});

function downloadConfirmationPdf(r: Restaurant, user: User | null) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const margin = 48;

  // Brand header band
  doc.setFillColor(239, 159, 39); // brand orange
  doc.rect(0, 0, W, 110, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(26);
  doc.text("MyTakeout", margin, 52);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(13);
  doc.text("Restaurant signup confirmation", margin, 78);

  // Greeting
  let y = 150;
  doc.setTextColor(29, 53, 87); // navy
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text(`Welcome, ${r.name}!`, margin, y);
  y += 22;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(70, 70, 70);
  const intro = doc.splitTextToSize(
    "Thanks for signing up to MyTakeout. Someone from our team will be in touch with you soon to get everything set up. This document is your signup summary.",
    W - margin * 2,
  );
  doc.text(intro, margin, y);
  y += intro.length * 14 + 16;

  // Details box
  doc.setDrawColor(220, 220, 220);
  doc.setFillColor(248, 249, 251);
  const boxTop = y;
  doc.roundedRect(margin, boxTop, W - margin * 2, 180, 8, 8, "FD");
  y += 24;
  doc.setFont("helvetica", "bold");
  doc.setTextColor(29, 53, 87);
  doc.setFontSize(13);
  doc.text("Submitted details", margin + 16, y);
  y += 18;

  const rows: Array<[string, string]> = [
    ["Restaurant", r.name],
    ["Cuisine", r.cuisine],
    ["Address", r.address],
    ["Postcode", r.postcode],
    ["Mobile", r.contactMobile ?? "—"],
    ["Email", r.contactEmail ?? user?.email ?? "—"],
    ["Website", r.website ? r.website : "— none (needs a website built)"],
    ["Submitted by", user?.name ?? "—"],
  ];
  doc.setFontSize(11);
  for (const [k, v] of rows) {
    doc.setFont("helvetica", "bold");
    doc.setTextColor(120, 120, 120);
    doc.text(k, margin + 16, y);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(30, 30, 30);
    const wrapped = doc.splitTextToSize(v, W - margin * 2 - 140);
    doc.text(wrapped, margin + 130, y);
    y += Math.max(wrapped.length * 14, 18);
  }

  // Offer block
  y = boxTop + 200;
  doc.setFillColor(29, 53, 87); // navy
  doc.roundedRect(margin, y, W - margin * 2, 130, 8, 8, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("Your MyTakeout package", margin + 16, y + 26);
  doc.setFontSize(28);
  doc.setTextColor(239, 159, 39);
  doc.text("£99", margin + 16, y + 64);
  doc.setFontSize(12);
  doc.setTextColor(255, 255, 255);
  doc.text("/ month", margin + 70, y + 64);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const offerText = doc.splitTextToSize(
    "No hidden fees, no commission per order — just your monthly subscription plus your payment processor's standard processing costs.",
    W - margin * 2 - 32,
  );
  doc.text(offerText, margin + 16, y + 92);

  // Footer
  doc.setTextColor(140, 140, 140);
  doc.setFontSize(9);
  doc.text(
    `Generated ${new Date().toLocaleString("en-GB")} — MyTakeout`,
    margin,
    doc.internal.pageSize.getHeight() - 24,
  );

  const safeName = r.name.replace(/[^a-z0-9-_]+/gi, "_");
  doc.save(`MyTakeout-confirmation-${safeName}.pdf`);
}



function WelcomePage() {
  const { id } = Route.useParams();
  const r = useRestaurant(id);
  const user = useAuth();

  if (!r) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="mx-auto max-w-2xl px-4 py-24 text-center">
          <h1 className="text-3xl font-bold">Submission not found</h1>
          <Link to="/" className="mt-4 inline-block text-brand hover:underline">← Back home</Link>
        </div>
      </div>
    );
  }

  const contactName = user?.name ?? "—";
  const contactEmail = r.contactEmail ?? user?.email ?? "—";
  const contactMobile = r.contactMobile ?? "—";

  const statusCopy = "A member of our team will review your request and be in touch shortly.";

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
          <div className="bg-linear-to-br from-brand to-brand/80 px-8 py-10 text-brand-foreground">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="size-8" />
              <h1 className="text-3xl font-bold sm:text-4xl">Your request has been sent to our team</h1>
            </div>
            <p className="mt-3 text-brand-foreground/90">
              Thanks for signing up to MyTakeout. {statusCopy}
            </p>
          </div>

          <div className="space-y-8 px-8 py-8">
            <section>
              <div className="flex items-center gap-2">
                <Sparkles className="size-5 text-brand" />
                <h2 className="text-xl font-bold">Your MyTakeout package</h2>
              </div>
              <div className="mt-4 rounded-2xl border border-border bg-background p-6">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold text-navy">£99</span>
                  <span className="text-muted-foreground">/ month</span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  No hidden fees, no commission per order — just your monthly subscription plus your payment processor's standard processing costs.
                </p>
                <ul className="mt-4 space-y-2 text-sm">
                  <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand" /> Your restaurant listed across MyTakeout</li>
                  <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand" /> Customer reviews & ratings</li>
                  <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand" /> Map pin on our UK discovery map</li>
                  {r.needsWebsite && (
                    <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-brand" /> We noticed you don't have a website — we can build one for you, just ask.</li>
                  )}
                </ul>
              </div>
            </section>

            <section className="rounded-2xl bg-navy/5 p-6">
              <h3 className="font-semibold text-navy">Submitted details</h3>
              <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                <div><dt className="text-muted-foreground">Cuisine</dt><dd className="font-medium">{r.cuisine}</dd></div>
                <div><dt className="text-muted-foreground">Postcode</dt><dd className="font-medium">{r.postcode}</dd></div>
                <div className="sm:col-span-2"><dt className="text-muted-foreground">Address</dt><dd className="font-medium">{r.address}</dd></div>
                <div><dt className="text-muted-foreground">Mobile</dt><dd className="font-medium">{contactMobile}</dd></div>
                <div><dt className="text-muted-foreground">Email</dt><dd className="font-medium break-all">{contactEmail}</dd></div>
                <div className="sm:col-span-2">
                  <dt className="text-muted-foreground">Website</dt>
                  <dd className="font-medium">{r.website ? <a href={r.website} target="_blank" rel="noreferrer" className="text-brand hover:underline">{r.website}</a> : <span className="text-muted-foreground italic">Needs a website built</span>}</dd>
                </div>
              </dl>
            </section>

            <div className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">Your team confirmation and summary are ready to download.</p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  type="button"
                  size="lg"
                  variant="outline"
                  onClick={() => downloadConfirmationPdf(r, user)}
                >
                  <Download className="mr-1" /> Download PDF
                </Button>
              </div>
            </div>

            <p className="text-center text-xs text-muted-foreground">
              Or view your <Link to="/restaurant/$id" params={{ id: r.id }} className="text-brand hover:underline">restaurant page</Link>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

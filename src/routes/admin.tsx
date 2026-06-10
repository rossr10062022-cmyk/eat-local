import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Shield, Store, ShoppingCart, DollarSign, Receipt, Users, Headset, BarChart3, Settings, FileText } from "lucide-react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth, useRestaurants, listUsers, addRestaurant, updateRestaurant, setRestaurantStatus, addAuditLog, listAuditLogs, normalizePostcode, updateUserRole, type Restaurant, type AdminRole } from "@/lib/store";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin control panel — MyTakeout" }] }),
  component: AdminPage,
});

function AdminPage() {
  const user = useAuth();
  const navigate = useNavigate();
  const restaurants = useRestaurants();
  const users = useMemo(() => listUsers(), []);
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [selectedRestaurant, setSelectedRestaurant] = useState("All restaurants");
  const [selectedRestaurantId, setSelectedRestaurantId] = useState(restaurants[0]?.id ?? "");
  const [editingRestaurantId, setEditingRestaurantId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState("Live local admin actions are enabled in this preview.");
  const [setupDraft, setSetupDraft] = useState({ menuCategories: "Starter, Mains, Desserts", deliveryZones: "Central, North, South", openingHours: "11:00–23:00", vatRate: "20", serviceCharge: "0", posType: "Till + printer" });
  const [draft, setDraft] = useState({
    name: "",
    cuisine: "",
    address: "",
    postcode: "",
    ownerName: "",
    contactEmail: "",
    contactMobile: "",
    planType: "Standard",
  });

  useEffect(() => {
    if (!user) {
      navigate({ to: "/login" });
      return;
    }
    if (user.role !== "admin") {
      navigate({ to: "/" });
    }
  }, [navigate, user]);

  useEffect(() => {
    if (selectedRestaurantData) {
      setSetupDraft({
        menuCategories: (selectedRestaurantData.menuCategories ?? ["Starter", "Mains", "Desserts"]).join(", "),
        deliveryZones: (selectedRestaurantData.deliveryZones ?? ["Central", "North", "South"]).join(", "),
        openingHours: selectedRestaurantData.openingHours ?? "11:00–23:00",
        vatRate: String(selectedRestaurantData.vatRate ?? 20),
        serviceCharge: String(selectedRestaurantData.serviceCharge ?? 0),
        posType: selectedRestaurantData.posType ?? "Till + printer",
      });
    }
  }, [selectedRestaurantData]);

  if (!user || user.role !== "admin") {
    return null;
  }

  const totalSales = restaurants.reduce((sum, restaurant) => sum + (restaurant.monthlySales ?? 0), 0);
  const totalOrders = restaurants.reduce((sum, restaurant) => sum + (restaurant.orderCount ?? 0), 0);
  const refundsTotal = restaurants.reduce((sum, restaurant) => sum + (restaurant.refunds ?? 0), 0);
  const activeRestaurants = restaurants.filter((restaurant) => restaurant.status !== "archived").length;
  const suspendedRestaurants = restaurants.filter((restaurant) => restaurant.status === "suspended").length;
  const revenueByStatus = {
    active: restaurants.filter((restaurant) => restaurant.status !== "archived" && restaurant.status !== "suspended").length,
    suspended: suspendedRestaurants,
    archived: restaurants.filter((restaurant) => restaurant.status === "archived").length,
  };
  const commissionOwed = restaurants.reduce(
    (sum, restaurant) => sum + (restaurant.monthlySales ?? 0) * ((restaurant.commissionRate ?? 8) / 100),
    0,
  );
  const auditLogs = listAuditLogs().slice(0, 8);
  const selectedRestaurantData = restaurants.find((restaurant) => restaurant.id === selectedRestaurantId) ?? restaurants[0];
  const filteredRestaurants = restaurants.filter((restaurant) => selectedRestaurant === "All restaurants" || restaurant.name.toLowerCase().includes(selectedRestaurant.toLowerCase()) || restaurant.cuisine.toLowerCase().includes(selectedRestaurant.toLowerCase()));

  const navItems = [
    { label: "Dashboard", icon: Shield },
    { label: "Restaurants", icon: Store },
    { label: "Orders", icon: ShoppingCart },
    { label: "Revenue", icon: DollarSign },
    { label: "Billing", icon: Receipt },
    { label: "Users", icon: Users },
    { label: "Support", icon: Headset },
    { label: "Reports", icon: BarChart3 },
    { label: "Settings", icon: Settings },
    { label: "Audit Logs", icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
        <section className="rounded-3xl border border-border bg-card p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand">Owner / admin control panel</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">Master control panel</h1>
          <p className="mt-3 max-w-3xl text-muted-foreground">Onboard restaurants, track platform revenue, manage billing, and remove or suspend clients safely from one admin system.</p>
        </section>

        <section className="rounded-3xl border border-border bg-card p-4 shadow-sm">
          <div className="flex flex-wrap gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Button
                  key={item.label}
                  type="button"
                  variant={activeTab === item.label ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveTab(item.label)}
                  className="gap-2"
                >
                  <Icon className="size-4" />
                  {item.label}
                </Button>
              );
            })}
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <article className="rounded-3xl border border-border bg-card p-6 shadow-sm"><p className="text-sm text-muted-foreground">Restaurants listed</p><p className="mt-2 text-3xl font-bold">{restaurants.length}</p><p className="mt-1 text-xs text-muted-foreground">{activeRestaurants} active · {suspendedRestaurants} paused</p></article>
          <article className="rounded-3xl border border-border bg-card p-6 shadow-sm"><p className="text-sm text-muted-foreground">Total orders</p><p className="mt-2 text-3xl font-bold">{totalOrders}</p><p className="mt-1 text-xs text-muted-foreground">Live order volume from the restaurant data</p></article>
          <article className="rounded-3xl border border-border bg-card p-6 shadow-sm"><p className="text-sm text-muted-foreground">Monthly gross sales</p><p className="mt-2 text-3xl font-bold">£{totalSales.toLocaleString()}</p><p className="mt-1 text-xs text-muted-foreground">Refunds: £{refundsTotal.toLocaleString()} tracked locally</p></article>
          <article className="rounded-3xl border border-border bg-card p-6 shadow-sm"><p className="text-sm text-muted-foreground">Platform commission owed</p><p className="mt-2 text-3xl font-bold">£{Math.round(commissionOwed).toLocaleString()}</p><p className="mt-1 text-xs text-muted-foreground">Calculated from current plan and commission settings</p></article>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <article className="rounded-3xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">Restaurant management</h2>
                <p className="text-sm text-muted-foreground">Add, edit, suspend, reactivate, and archive restaurant accounts in this local preview.</p>
              </div>
              <Button type="button" className="bg-brand text-brand-foreground hover:bg-brand/90" onClick={() => { setEditingRestaurantId(null); setDraft({ name: "", cuisine: "", address: "", postcode: "", ownerName: "", contactEmail: "", contactMobile: "", planType: "Standard" }); }}>New restaurant</Button>
            </div>

            <form onSubmit={(event) => {
              event.preventDefault();
              const postcode = normalizePostcode(draft.postcode || "SW1A");
              const base = {
                name: draft.name.trim(),
                cuisine: draft.cuisine.trim(),
                address: draft.address.trim(),
                postcode,
                ownerName: draft.ownerName.trim(),
                contactEmail: draft.contactEmail.trim(),
                contactMobile: draft.contactMobile.trim(),
                planType: draft.planType,
                imageUrl: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop",
                lat: 51.5 + Math.random() * 0.2,
                lng: -0.1 - Math.random() * 0.2,
                reviews: [],
                status: "active" as const,
                commissionRate: 8,
                monthlySales: 0,
                weeklySales: 0,
                dailySales: 0,
                orderCount: 0,
                refunds: 0,
                invoiceStatus: "paid" as const,
              };

              if (editingRestaurantId) {
                updateRestaurant(editingRestaurantId, { ...base, status: restaurants.find((item) => item.id === editingRestaurantId)?.status ?? "active" });
                addAuditLog({ action: "Restaurant edited", detail: `${base.name} updated in the local admin panel`, admin: user?.name ?? "Owner Admin" });
                setStatusMessage(`${base.name} updated successfully.`);
              } else {
                addRestaurant(base);
                addAuditLog({ action: "Restaurant created", detail: `${base.name} added through the local admin panel`, admin: user?.name ?? "Owner Admin" });
                setStatusMessage(`${base.name} added successfully.`);
              }

              setEditingRestaurantId(null);
              setDraft({ name: "", cuisine: "", address: "", postcode: "", ownerName: "", contactEmail: "", contactMobile: "", planType: "Standard" });
            }} className="mt-4 space-y-3 rounded-2xl border border-border bg-muted/30 p-4">
              <div className="grid gap-3 md:grid-cols-2">
                <Input required value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} placeholder="Restaurant name" />
                <Input required value={draft.cuisine} onChange={(event) => setDraft((current) => ({ ...current, cuisine: event.target.value }))} placeholder="Cuisine" />
                <Input required value={draft.address} onChange={(event) => setDraft((current) => ({ ...current, address: event.target.value }))} placeholder="Address" />
                <Input required value={draft.postcode} onChange={(event) => setDraft((current) => ({ ...current, postcode: event.target.value }))} placeholder="Postcode" />
                <Input value={draft.ownerName} onChange={(event) => setDraft((current) => ({ ...current, ownerName: event.target.value }))} placeholder="Owner / contact name" />
                <Input value={draft.contactEmail} onChange={(event) => setDraft((current) => ({ ...current, contactEmail: event.target.value }))} placeholder="Contact email" />
                <Input value={draft.contactMobile} onChange={(event) => setDraft((current) => ({ ...current, contactMobile: event.target.value }))} placeholder="Contact phone" />
                <Input value={draft.planType} onChange={(event) => setDraft((current) => ({ ...current, planType: event.target.value }))} placeholder="Plan type" />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button type="submit" className="bg-brand text-brand-foreground hover:bg-brand/90">{editingRestaurantId ? "Save changes" : "Add restaurant"}</Button>
                {editingRestaurantId && <Button type="button" variant="outline" onClick={() => { setEditingRestaurantId(null); setDraft({ name: "", cuisine: "", address: "", postcode: "", ownerName: "", contactEmail: "", contactMobile: "", planType: "Standard" }); }}>Cancel</Button>}
                <p className="text-sm text-muted-foreground">{statusMessage}</p>
              </div>
            </form>

            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-border bg-muted/30 p-3">
              <Input value={selectedRestaurant} onChange={(e) => setSelectedRestaurant(e.target.value)} className="h-10" placeholder="Filter restaurant" />
              <Button type="button" variant="outline" onClick={() => addAuditLog({ action: "Reports exported", detail: "Local reports export preview triggered", admin: user?.name ?? "Owner Admin" })}>Export reports</Button>
            </div>
            <div className="mt-4 space-y-3">
              {restaurants.filter((restaurant) => selectedRestaurant === "All restaurants" || restaurant.name.toLowerCase().includes(selectedRestaurant.toLowerCase()) || restaurant.cuisine.toLowerCase().includes(selectedRestaurant.toLowerCase())).map((restaurant) => (
                <article key={restaurant.id} className="rounded-2xl border border-border bg-muted/30 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-brand">{restaurant.cuisine}</p>
                      <h3 className="text-lg font-semibold">{restaurant.name}</h3>
                      <p className="text-sm text-muted-foreground">{restaurant.address} · {restaurant.postcode}</p>
                      <p className="mt-1 text-xs text-muted-foreground">Owner: {restaurant.ownerName ?? "Not set"} · Contact: {restaurant.contactEmail ?? "No contact set"}</p>
                      <p className="mt-1 text-xs text-muted-foreground">Plan: {restaurant.planType ?? "Standard"} · Commission: {restaurant.commissionRate ?? 8}% · Sales: £{(restaurant.monthlySales ?? 0).toLocaleString()}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${restaurant.status === "suspended" ? "bg-amber-500/10 text-amber-700" : restaurant.status === "archived" ? "bg-rose-500/10 text-rose-700" : "bg-emerald-500/10 text-emerald-700"}`}>
                      {restaurant.status ?? "active"}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => { setEditingRestaurantId(restaurant.id); setDraft({ name: restaurant.name, cuisine: restaurant.cuisine, address: restaurant.address, postcode: restaurant.postcode, ownerName: restaurant.ownerName ?? "", contactEmail: restaurant.contactEmail ?? "", contactMobile: restaurant.contactMobile ?? "", planType: restaurant.planType ?? "Standard" }); setStatusMessage(`Editing ${restaurant.name}.`); }}>Edit</Button>
                    <Button type="button" variant="outline" size="sm" onClick={() => { setRestaurantStatus(restaurant.id, "suspended", "Paused from admin panel"); setStatusMessage(`${restaurant.name} suspended.`); }}>Suspend</Button>
                    <Button type="button" variant="outline" size="sm" onClick={() => { setRestaurantStatus(restaurant.id, "active"); setStatusMessage(`${restaurant.name} reactivated.`); }}>Reactivate</Button>
                    <Button type="button" variant="outline" size="sm" onClick={() => { setRestaurantStatus(restaurant.id, "archived", "Archived from admin panel"); setStatusMessage(`${restaurant.name} archived.`); }}>Archive</Button>
                  </div>
                </article>
              ))}
            </div>
          </article>

          <article className="rounded-3xl border border-border bg-card p-6 shadow-sm">
            <h2 className="text-xl font-semibold">Billing & revenue</h2>
            <p className="text-sm text-muted-foreground">Live local billing values from the restaurant records.</p>
            <div className="mt-4 space-y-3 text-sm">
              {restaurants.map((restaurant) => (
                <article key={`${restaurant.id}-billing`} className="rounded-2xl border border-border bg-muted/30 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-foreground">{restaurant.name}</p>
                      <p className="text-xs text-muted-foreground">Plan: {restaurant.planType ?? "Standard"} · Commission: {restaurant.commissionRate ?? 8}% · Invoice: {restaurant.invoiceStatus ?? "paid"}</p>
                    </div>
                    <Button type="button" variant="outline" size="sm" onClick={() => { updateRestaurant(restaurant.id, { planType: restaurant.planType ?? "Standard", commissionRate: restaurant.commissionRate ?? 8 }); addAuditLog({ action: "Billing updated", detail: `${restaurant.name} billing settings refreshed locally`, admin: user?.name ?? "Owner Admin" }); setStatusMessage(`${restaurant.name} billing updated.`); }}>Refresh</Button>
                  </div>
                </article>
              ))}
            </div>
          </article>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <article className="rounded-3xl border border-border bg-card p-6 shadow-sm">
            <h2 className="text-xl font-semibold">Orders dashboard</h2>
            <p className="text-sm text-muted-foreground">Live order counts, refunds, and status snapshots from the local restaurant data.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <article className="rounded-2xl border border-border bg-muted/30 p-4">Live orders: {totalOrders}</article>
              <article className="rounded-2xl border border-border bg-muted/30 p-4">Paid invoices: {restaurants.filter((restaurant) => restaurant.invoiceStatus === "paid").length}</article>
              <article className="rounded-2xl border border-border bg-muted/30 p-4">Pending / failed billing: {restaurants.filter((restaurant) => restaurant.invoiceStatus === "unpaid" || restaurant.invoiceStatus === "failed").length}</article>
              <article className="rounded-2xl border border-border bg-muted/30 p-4">Refunds tracked: £{refundsTotal.toLocaleString()}</article>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              {restaurants.slice(0, 4).map((restaurant) => (
                <article key={`order-${restaurant.id}`} className="rounded-2xl border border-border bg-muted/30 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-foreground">{restaurant.name}</p>
                      <p className="text-xs text-muted-foreground">{restaurant.cuisine} · {restaurant.address}</p>
                    </div>
                    <span className="rounded-full bg-brand/10 px-2.5 py-1 text-[11px] uppercase tracking-[0.2em] text-brand">{restaurant.status ?? "active"}</span>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">Orders: {restaurant.orderCount ?? 0} · Monthly sales: £{(restaurant.monthlySales ?? 0).toLocaleString()}</p>
                </article>
              ))}
            </div>
          </article>

          <article className="rounded-3xl border border-border bg-card p-6 shadow-sm">
            <h2 className="text-xl font-semibold">Admin roles & permissions</h2>
            <p className="text-sm text-muted-foreground">Assign the built-in admin roles used for real local access controls.</p>
            <div className="mt-4 space-y-3 text-sm">
              {users.map((entry) => (
                <article key={entry.email} className="rounded-2xl border border-border bg-muted/30 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-foreground">{entry.name}</p>
                      <p className="text-xs text-muted-foreground">{entry.email}</p>
                      <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-brand">{entry.adminRole ?? "Read Only Admin"}</p>
                    </div>
                    <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] uppercase tracking-[0.2em] text-emerald-700">{entry.permissions?.join(", ") ?? "reports"}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(['Super Admin', 'Finance Admin', 'Support Admin', 'Restaurant Setup Admin', 'Read Only Admin'] as AdminRole[]).map((role) => (
                      <Button
                        key={`${entry.email}-${role}`}
                        type="button"
                        variant={entry.adminRole === role ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                          updateUserRole(entry.email, role);
                          addAuditLog({ action: "Admin role changed", detail: `${entry.name} assigned ${role}`, admin: user?.name ?? "Owner Admin" });
                          setStatusMessage(`${entry.name} now has the ${role} role.`);
                        }}
                      >
                        {role}
                      </Button>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </article>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <article className="rounded-3xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold">Restaurant setup</h2>
                <p className="text-sm text-muted-foreground">Configure menu categories, delivery zones, opening times, VAT, service charges, and POS details for the selected restaurant.</p>
              </div>
              <select
                value={selectedRestaurantId}
                onChange={(event) => setSelectedRestaurantId(event.target.value)}
                className="rounded-xl border border-input bg-background px-3 py-2 text-sm"
              >
                {restaurants.map((restaurant) => <option key={restaurant.id} value={restaurant.id}>{restaurant.name}</option>)}
              </select>
            </div>
            {selectedRestaurantData && (
              <form onSubmit={(event) => {
                event.preventDefault();
                updateRestaurant(selectedRestaurantData.id, {
                  menuCategories: setupDraft.menuCategories.split(",").map((value) => value.trim()).filter(Boolean),
                  deliveryZones: setupDraft.deliveryZones.split(",").map((value) => value.trim()).filter(Boolean),
                  openingHours: setupDraft.openingHours,
                  vatRate: Number(setupDraft.vatRate) || 20,
                  serviceCharge: Number(setupDraft.serviceCharge) || 0,
                  posType: setupDraft.posType,
                });
                addAuditLog({ action: "Restaurant setup changed", detail: `${selectedRestaurantData.name} setup values updated locally`, admin: user?.name ?? "Owner Admin" });
                setStatusMessage(`${selectedRestaurantData.name} setup updated.`);
              }} className="mt-4 space-y-3 rounded-2xl border border-border bg-muted/30 p-4">
                <div className="grid gap-3 md:grid-cols-2">
                  <Input value={setupDraft.menuCategories} onChange={(event) => setSetupDraft((current) => ({ ...current, menuCategories: event.target.value }))} placeholder="Menu categories" />
                  <Input value={setupDraft.deliveryZones} onChange={(event) => setSetupDraft((current) => ({ ...current, deliveryZones: event.target.value }))} placeholder="Delivery zones" />
                  <Input value={setupDraft.openingHours} onChange={(event) => setSetupDraft((current) => ({ ...current, openingHours: event.target.value }))} placeholder="Opening hours" />
                  <Input value={setupDraft.vatRate} onChange={(event) => setSetupDraft((current) => ({ ...current, vatRate: event.target.value }))} placeholder="VAT %" />
                  <Input value={setupDraft.serviceCharge} onChange={(event) => setSetupDraft((current) => ({ ...current, serviceCharge: event.target.value }))} placeholder="Service charge" />
                  <Input value={setupDraft.posType} onChange={(event) => setSetupDraft((current) => ({ ...current, posType: event.target.value }))} placeholder="POS / printer setup" />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Button type="submit" className="bg-brand text-brand-foreground hover:bg-brand/90">Save setup</Button>
                  <p className="text-sm text-muted-foreground">{statusMessage}</p>
                </div>
              </form>
            )}
          </article>

          <article className="rounded-3xl border border-border bg-card p-6 shadow-sm">
            <h2 className="text-xl font-semibold">Reports & revenue dashboard</h2>
            <p className="text-sm text-muted-foreground">Local reports for revenue, refunds, commissions, and active restaurant status.</p>
            <div className="mt-4 space-y-3 text-sm">
              <article className="rounded-2xl border border-border bg-muted/30 p-4">Gross monthly revenue: £{totalSales.toLocaleString()}</article>
              <article className="rounded-2xl border border-border bg-muted/30 p-4">Commission owed: £{Math.round(commissionOwed).toLocaleString()}</article>
              <article className="rounded-2xl border border-border bg-muted/30 p-4">Active restaurants: {revenueByStatus.active} · Suspended: {revenueByStatus.suspended} · Archived: {revenueByStatus.archived}</article>
              <article className="rounded-2xl border border-border bg-muted/30 p-4">Refunds tracked: £{refundsTotal.toLocaleString()} · Orders: {totalOrders}</article>
            </div>
            <Button type="button" className="mt-4" onClick={() => { addAuditLog({ action: "Reports exported", detail: "Local admin report generated", admin: user?.name ?? "Owner Admin" }); setStatusMessage("Report snapshot generated locally."); }}>Generate report</Button>
          </article>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <article className="rounded-3xl border border-border bg-card p-6 shadow-sm">
            <h2 className="text-xl font-semibold">Billing management</h2>
            <p className="text-sm text-muted-foreground">Plan, commission, invoice status, and billing updates are reflected on the live admin cards.</p>
            <div className="mt-4 space-y-3 text-sm">
              {restaurants.map((restaurant) => (
                <article key={`${restaurant.id}-billing`} className="rounded-2xl border border-border bg-muted/30 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-foreground">{restaurant.name}</p>
                      <p className="text-xs text-muted-foreground">Plan: {restaurant.planType ?? "Standard"} · Commission: {restaurant.commissionRate ?? 8}% · Invoice: {restaurant.invoiceStatus ?? "paid"}</p>
                    </div>
                    <Button type="button" variant="outline" size="sm" onClick={() => { updateRestaurant(restaurant.id, { planType: restaurant.planType ?? "Standard", commissionRate: restaurant.commissionRate ?? 8, invoiceStatus: restaurant.invoiceStatus ?? "paid" }); addAuditLog({ action: "Billing refreshed", detail: `${restaurant.name} billing snapshot refreshed locally`, admin: user?.name ?? "Owner Admin" }); setStatusMessage(`${restaurant.name} billing refreshed.`); }}>Refresh</Button>
                  </div>
                </article>
              ))}
            </div>
          </article>

          <article className="rounded-3xl border border-border bg-card p-6 shadow-sm">
            <h2 className="text-xl font-semibold">Audit logs</h2>
            <p className="text-sm text-muted-foreground">Local audit trail for restaurant creation, edits, suspensions, billing changes, and admin actions.</p>
            <div className="mt-4 space-y-3 text-sm">
              {auditLogs.length ? auditLogs.map((entry) => (
                <article key={entry.id} className="rounded-2xl border border-border bg-muted/30 p-4">
                  <p className="font-semibold text-foreground">{entry.action}</p>
                  <p className="text-xs text-muted-foreground">{entry.detail}</p>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-brand">{new Date(entry.createdAt).toLocaleString()} · {entry.admin}</p>
                </article>
              )) : <article className="rounded-2xl border border-border bg-muted/30 p-4">No local audit events yet.</article>}
            </div>
          </article>
        </section>
      </main>
    </div>
  );
}

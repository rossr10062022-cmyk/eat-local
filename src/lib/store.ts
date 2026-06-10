import { useEffect, useState, useSyncExternalStore } from "react";

export type Review = {
  id: string;
  author: string;
  rating: number;
  text: string;
  createdAt: number;
};

export type RestaurantStatus = "active" | "suspended" | "archived";
export type InvoiceStatus = "paid" | "unpaid" | "failed";
export type AdminRole = "Super Admin" | "Finance Admin" | "Support Admin" | "Restaurant Setup Admin" | "Read Only Admin";

export type Restaurant = {
  id: string;
  name: string;
  cuisine: string;
  address: string;
  postcode: string; // outward code e.g. "EC1A"
  imageUrl: string;
  menuUrl?: string;
  gallery?: string[];
  website?: string;
  needsWebsite?: boolean;
  ownerName?: string;
  contactMobile?: string;
  contactEmail?: string;
  lat: number;
  lng: number;
  reviews: Review[];
  status?: RestaurantStatus;
  planType?: string;
  commissionRate?: number;
  monthlySales?: number;
  weeklySales?: number;
  dailySales?: number;
  orderCount?: number;
  refunds?: number;
  invoiceStatus?: InvoiceStatus;
  suspendedReason?: string;
  updatedAt?: number;
  deliveryZones?: string[];
  menuCategories?: string[];
  openingHours?: string;
  vatRate?: number;
  serviceCharge?: number;
  posType?: string;
};

const KEY = "mytakeout.restaurants.v1";
const AUTH_KEY = "mytakeout.auth.v1";
const USERS_KEY = "mytakeout.users.v1";
const AUDIT_KEY = "mytakeout.audit.v1";

const seed: Restaurant[] = [
  {
    id: "r1",
    name: "Bella Napoli",
    cuisine: "Italian",
    address: "12 King's Rd, London",
    postcode: "SW3",
    imageUrl: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&auto=format&fit=crop",
    ownerName: "Luca Romano",
    contactEmail: "bella@mytakeout.test",
    contactMobile: "+44 7711 223344",
    lat: 51.4875, lng: -0.1687,
    status: "active",
    planType: "Standard",
    commissionRate: 8,
    monthlySales: 12450,
    weeklySales: 2860,
    dailySales: 520,
    orderCount: 88,
    refunds: 140,
    invoiceStatus: "paid",
    reviews: [
      { id: "rv1", author: "Sam", rating: 5, text: "Best pizza in town!", createdAt: Date.now() - 86400000 },
      { id: "rv2", author: "Priya", rating: 4, text: "Lovely tiramisu.", createdAt: Date.now() - 200000000 },
    ],
  },
  {
    id: "r2",
    name: "Curry Leaf",
    cuisine: "Indian",
    address: "45 Brick Ln, London",
    postcode: "E1",
    imageUrl: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800&auto=format&fit=crop",
    ownerName: "Maya Khan",
    contactEmail: "curry@mytakeout.test",
    contactMobile: "+44 7712 334455",
    lat: 51.5203, lng: -0.0717,
    status: "active",
    planType: "Growth",
    commissionRate: 10,
    monthlySales: 16800,
    weeklySales: 3920,
    dailySales: 680,
    orderCount: 112,
    refunds: 220,
    invoiceStatus: "paid",
    reviews: [
      { id: "rv3", author: "Tom", rating: 5, text: "Authentic and rich flavours.", createdAt: Date.now() - 100000000 },
    ],
  },
  {
    id: "r3",
    name: "Dragon Wok",
    cuisine: "Chinese",
    address: "8 Deansgate, Manchester",
    postcode: "M3",
    imageUrl: "https://images.unsplash.com/photo-1552611052-33e04de081de?w=800&auto=format&fit=crop",
    ownerName: "Jun Park",
    contactEmail: "dragon@mytakeout.test",
    contactMobile: "+44 7713 445566",
    lat: 53.4808, lng: -2.2426,
    status: "suspended",
    planType: "Starter",
    commissionRate: 6,
    monthlySales: 6200,
    weeklySales: 1450,
    dailySales: 260,
    orderCount: 43,
    refunds: 65,
    invoiceStatus: "unpaid",
    reviews: [],
  },
  {
    id: "r4",
    name: "The Highland Grill",
    cuisine: "British",
    address: "22 Royal Mile, Edinburgh",
    postcode: "EH1",
    imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?w=800&auto=format&fit=crop",
    ownerName: "Elliot Scott",
    contactEmail: "highland@mytakeout.test",
    contactMobile: "+44 7714 556677",
    lat: 55.9533, lng: -3.1883,
    status: "active",
    planType: "Premium",
    commissionRate: 12,
    monthlySales: 21500,
    weeklySales: 5010,
    dailySales: 900,
    orderCount: 138,
    refunds: 310,
    invoiceStatus: "failed",
    reviews: [
      { id: "rv4", author: "Eilidh", rating: 4, text: "Great steak and atmosphere.", createdAt: Date.now() - 50000000 },
    ],
  },
  {
    id: "r5",
    name: "Sushi Sora",
    cuisine: "Japanese",
    address: "5 Park Row, Leeds",
    postcode: "LS1",
    imageUrl: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&auto=format&fit=crop",
    ownerName: "Sora Lee",
    contactEmail: "sushi@mytakeout.test",
    contactMobile: "+44 7715 667788",
    lat: 53.7997, lng: -1.5492,
    status: "active",
    planType: "Standard",
    commissionRate: 8,
    monthlySales: 9800,
    weeklySales: 2340,
    dailySales: 430,
    orderCount: 67,
    refunds: 90,
    invoiceStatus: "paid",
    reviews: [],
  },
  {
    id: "r6",
    name: "El Toro Tapas",
    cuisine: "Spanish",
    address: "10 Cardiff Bay, Cardiff",
    postcode: "CF10",
    imageUrl: "https://images.unsplash.com/photo-1515443961218-a51367888e4b?w=800&auto=format&fit=crop",
    ownerName: "Marta Diaz",
    contactEmail: "tapas@mytakeout.test",
    contactMobile: "+44 7716 778899",
    lat: 51.4633, lng: -3.1646,
    status: "archived",
    planType: "Starter",
    commissionRate: 5,
    monthlySales: 3200,
    weeklySales: 780,
    dailySales: 140,
    orderCount: 26,
    refunds: 35,
    invoiceStatus: "unpaid",
    reviews: [],
  },
];

let restaurants: Restaurant[] = [];
const listeners = new Set<() => void>();

function load() {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(KEY);
    restaurants = raw ? JSON.parse(raw) : seed;
    if (!raw) localStorage.setItem(KEY, JSON.stringify(seed));
  } catch {
    restaurants = seed;
  }
}

function persist() {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(restaurants));
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

let loaded = false;
function ensureLoaded() {
  if (!loaded && typeof window !== "undefined") {
    load();
    loaded = true;
  }
}

function getRestaurantsSnapshot(): Restaurant[] {
  if (typeof window === "undefined") {
    return seed;
  }

  ensureLoaded();
  return restaurants;
}

export function useRestaurants(): Restaurant[] {
  const data = useSyncExternalStore(
    subscribe,
    getRestaurantsSnapshot,
    () => seed,
  );
  return data;
}

export function useRestaurant(id: string | undefined): Restaurant | undefined {
  const all = useRestaurants();
  return all.find((r) => r.id === id);
}

export function addRestaurant(r: Omit<Restaurant, "id" | "reviews">) {
  ensureLoaded();
  const newR: Restaurant = { ...r, id: `r${Date.now()}`, reviews: [] };
  restaurants = [newR, ...restaurants];
  persist();
  return newR;
}

export function addReview(restaurantId: string, review: Omit<Review, "id" | "createdAt">) {
  ensureLoaded();
  restaurants = restaurants.map((r) =>
    r.id === restaurantId
      ? { ...r, reviews: [{ ...review, id: `rv${Date.now()}`, createdAt: Date.now() }, ...r.reviews] }
      : r,
  );
  persist();
}

export function updateRestaurant(restaurantId: string, updates: Partial<Restaurant>) {
  ensureLoaded();
  restaurants = restaurants.map((r) =>
    r.id === restaurantId
      ? { ...r, ...updates, updatedAt: Date.now(), status: updates.status ?? r.status ?? "active" }
      : r,
  );
  persist();
}

export type AuditEntry = {
  id: string;
  action: string;
  detail: string;
  admin: string;
  createdAt: number;
};

function readAuditLogs(): AuditEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(AUDIT_KEY);
    return raw ? (JSON.parse(raw) as AuditEntry[]) : [];
  } catch {
    return [];
  }
}

function writeAuditLogs(entries: AuditEntry[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(AUDIT_KEY, JSON.stringify(entries));
}

export function listAuditLogs() {
  return readAuditLogs();
}

export function addAuditLog(entry: Omit<AuditEntry, "id" | "createdAt">) {
  const logs = readAuditLogs();
  logs.unshift({
    id: `audit-${Date.now()}`,
    createdAt: Date.now(),
    ...entry,
  });
  writeAuditLogs(logs.slice(0, 50));
}

export function setRestaurantStatus(restaurantId: string, status: RestaurantStatus, reason?: string) {
  ensureLoaded();
  restaurants = restaurants.map((restaurant) =>
    restaurant.id === restaurantId
      ? {
          ...restaurant,
          status,
          suspendedReason: status === "suspended" ? reason ?? "Suspended from the admin panel" : undefined,
          updatedAt: Date.now(),
        }
      : restaurant,
  );
  persist();

  const label = status === "active" ? "reactivated" : status;
  addAuditLog({
    action: `Restaurant ${label}`,
    detail: `${restaurantId} set to ${status}${reason ? ` — ${reason}` : ""}`,
    admin: "Admin",
  });
}

export function avgRating(r: Restaurant): number {
  if (!r.reviews.length) return 0;
  return r.reviews.reduce((s, x) => s + x.rating, 0) / r.reviews.length;
}

// --- Auth (mock, localStorage) ---
export type UserRole = "customer" | "restaurant" | "admin";

export type User = {
  email: string;
  name: string;
  postcode: string;
  role?: UserRole;
  password?: string;
  restaurantId?: string;
  adminRole?: AdminRole;
  permissions?: string[];
};

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      if (raw) setUser(JSON.parse(raw));
    } catch {}
    const onStorage = () => {
      const raw = localStorage.getItem(AUTH_KEY);
      setUser(raw ? JSON.parse(raw) : null);
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("mytakeout-auth", onStorage);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("mytakeout-auth", onStorage);
    };
  }, []);
  return user;
}

export function login(user: User) {
  localStorage.setItem(AUTH_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event("mytakeout-auth"));
}

export function logout() {
  localStorage.removeItem(AUTH_KEY);
  window.dispatchEvent(new Event("mytakeout-auth"));
}

function loadUsers() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (raw) return JSON.parse(raw) as User[];
  } catch {}
  return [];
}

function persistUsers(users: User[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

const seedUsers: User[] = [
  {
    email: "admin@mytakeout.com",
    name: "Owner Admin",
    postcode: "SW1A",
    role: "admin",
    password: "admin123",
    adminRole: "Super Admin",
    permissions: ["restaurants", "revenue", "billing", "users", "reports", "audit"],
  },
  {
    email: "restaurant@example.com",
    name: "Maya Kitchen",
    postcode: "SW3",
    role: "restaurant",
    password: "restaurant123",
    restaurantId: "r1",
    adminRole: "Restaurant Setup Admin",
    permissions: ["restaurants", "setup"],
  },
];

export function ensureUsersLoaded() {
  if (typeof window === "undefined") return;
  const existing = loadUsers();
  if (!existing.length) {
    persistUsers(seedUsers);
  }
}

export function listUsers() {
  ensureUsersLoaded();
  return loadUsers();
}

export function createUserAccount(user: User) {
  ensureUsersLoaded();
  const users = loadUsers();
  const email = user.email.trim().toLowerCase();
  if (users.some((entry) => entry.email.toLowerCase() === email)) {
    return null;
  }
  const created = { ...user, email, password: user.password ?? "welcome123" };
  users.push(created);
  persistUsers(users);
  return created;
}

export function updateUserRole(email: string, adminRole: AdminRole) {
  ensureUsersLoaded();
  const users = loadUsers().map((entry) =>
    entry.email.toLowerCase() === email.trim().toLowerCase()
      ? { ...entry, adminRole, permissions: getPermissionsForRole(adminRole) }
      : entry,
  );
  persistUsers(users);
  return users;
}

function getPermissionsForRole(role: AdminRole) {
  switch (role) {
    case "Super Admin":
      return ["restaurants", "revenue", "billing", "users", "reports", "audit", "setup"];
    case "Finance Admin":
      return ["revenue", "billing", "reports"];
    case "Support Admin":
      return ["restaurants", "orders", "support", "audit"];
    case "Restaurant Setup Admin":
      return ["restaurants", "setup", "reports"];
    default:
      return ["reports"];
  }
}

export function authenticateUser(email: string, password: string, role?: UserRole) {
  ensureUsersLoaded();
  const users = loadUsers();
  const match = users.find((entry) => entry.email.toLowerCase() === email.trim().toLowerCase());
  if (!match) return null;
  if (match.password && match.password !== password) return null;
  if (role && match.role !== role) return null;
  return match;
}

export function updatePostcode(postcode: string) {
  const raw = localStorage.getItem(AUTH_KEY);
  if (!raw) return;
  const u = JSON.parse(raw);
  localStorage.setItem(AUTH_KEY, JSON.stringify({ ...u, postcode }));
  window.dispatchEvent(new Event("mytakeout-auth"));
}

export function normalizePostcode(p: string): string {
  return p.replace(/\s+/g, "").toUpperCase().slice(0, 4);
}

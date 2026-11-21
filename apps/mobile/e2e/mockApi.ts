import type { Page, Route } from "@playwright/test";

// A fake Lumora API for UI tests. It mirrors the real rules that matter to the screens
// (for example the free 2-routine limit), but it is only a stand-in: the real rules are
// unit-tested in apps/api. No test ever talks to the real API or database.

export const API_ORIGIN = "http://127.0.0.1:4999";
const APP_ORIGIN = "http://localhost:8099";
const FREE_LIMIT = 2;

export const PRODUCTS = [
  { id: "p1", name: "Gentle Foaming Cleanser", brand: "Cetaphil", category: "cleanser", ingredients: [], price: 399, imageUrl: null },
  { id: "p2", name: "Vitamin C Serum", brand: "Minimalist", category: "serum", ingredients: [], price: 599, imageUrl: null },
  { id: "p3", name: "Oil-Free Moisturiser", brand: "Neutrogena", category: "moisturiser", ingredients: [], price: 449, imageUrl: null },
  { id: "p4", name: "SPF 50 Sunscreen", brand: "La Shield", category: "sunscreen", ingredients: [], price: 699, imageUrl: null },
  { id: "p5", name: "Retinol Night Cream", brand: "Olay", category: "treatment", ingredients: [], price: 899, imageUrl: null },
];

export interface MockRoutine {
  id: string;
  name: string;
  timeOfDay: "morning" | "evening";
  steps: { id: string; productId: string; productName: string; productCategory?: string | undefined; stepOrder: number; completed: boolean }[];
}

export interface MockState {
  isPremium: boolean;
  hasPassword: boolean;
  routines: MockRoutine[];
  /** Every request the app made, as "METHOD /path", so tests can assert on them. */
  requests: string[];
  /** Hosts the app tried to reach that were not the app or the mock API (all were blocked). */
  blockedHosts: string[];
}

let nextId = 100;

export function routine(name: string, timeOfDay: "morning" | "evening", productIds: string[], done = 0): MockRoutine {
  const id = `r${nextId++}`;
  return {
    id,
    name,
    timeOfDay,
    steps: productIds.map((pid, i) => ({
      id: `${id}-s${i}`,
      productId: pid,
      productName: PRODUCTS.find((p) => p.id === pid)?.name ?? "Product",
      productCategory: PRODUCTS.find((p) => p.id === pid)?.category,
      stepOrder: i,
      completed: i < done,
    })),
  };
}

const json = (route: Route, status: number, body: unknown) =>
  route.fulfill({
    status,
    contentType: "application/json",
    headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" },
    body: JSON.stringify(body),
  });

export async function installMockApi(page: Page, initial: Partial<MockState> = {}): Promise<MockState> {
  const state: MockState = {
    isPremium: false,
    hasPassword: true,
    routines: [],
    requests: [],
    blockedHosts: [],
    ...initial,
  };

  // Anything that is not the app itself or the mock API is blocked, so a test can never reach a real service.
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin === APP_ORIGIN || url.origin === API_ORIGIN || url.protocol === "data:" || url.protocol === "blob:") {
      return route.fallback();
    }
    state.blockedHosts.push(url.host);
    return route.abort();
  });

  await page.route(`${API_ORIGIN}/**`, async (route) => {
    const req = route.request();
    const { pathname } = new URL(req.url());
    const method = req.method();
    state.requests.push(`${method} ${pathname}`);

    if (method === "OPTIONS") return json(route, 204, {});

    const user = { id: "u1", email: "anshika@example.com", name: "Anshika Sharma", isPremium: state.isPremium };

    if (method === "POST" && pathname === "/auth/login") {
      return json(route, 200, { accessToken: "mock-access-token", refreshToken: "mock-refresh-token", user });
    }
    if (pathname === "/users/me" && method === "GET") {
      return json(route, 200, { ...user, createdAt: "2026-01-01T00:00:00Z", isAdmin: false, hasPassword: state.hasPassword });
    }
    if (pathname === "/skin-profile/me") {
      return json(route, 200, {
        id: "sp1", skinType: "oily", concerns: ["acne", "pores"], sensitivities: [], goals: [],
        completeness: { percent: 80, done: [], missing: [] },
      });
    }
    if (pathname === "/recommendations/latest") {
      return json(route, 200, {
        id: "rec1",
        headline: "Light hydration and high SPF today",
        summary: "UV is high and humidity is low, so keep it light and protect your skin.",
        tips: [
          { source: "uv", title: "UV is high", detail: "Reapply sunscreen every two hours." },
          { source: "humidity", title: "Dry air", detail: "Use a humectant serum under your moisturiser." },
        ],
        pick: { productId: "p2", userProductId: null, name: "Vitamin C Serum", brand: "Minimalist", category: "serum", price: 599, owned: false, reason: "Lightweight antioxidant protection for a high-UV day, and it suits oily skin." },
        conditions: { temp: 31, humidity: 28, uvNow: 6, uvMax: 9, aqi: 132, pm25: 48, condition: "Sunny" },
        generatedAt: "2026-11-20T08:00:00Z",
      });
    }
    if (pathname === "/recommendations/for-you") {
      return json(route, 200, {
        basedOn: ["Oily skin", "Acne", "No fragrance", "Up to ₹2000"],
        budget: 2000,
        plan: { total: 399, productCount: 1 },
        areas: [
          {
            key: "concern:acne",
            label: "Acne & breakouts",
            reason: "You told us you get breakouts",
            tips: ["Change your pillowcase twice a week, it collects oil and bacteria that transfer back to your skin."],
            emptyReason: null,
            items: [
              { productId: "p1", userProductId: null, name: "Gentle Foaming Cleanser", brand: "Cetaphil", price: 399, category: "cleanser", keyIngredient: "Niacinamide", why: "Fragrance-free and gentle on breakout-prone skin.", tag: "featured", url: null, alsoFor: [] },
            ],
          },
          {
            key: "skin:oily",
            label: "Oily skin care",
            reason: "You have oily skin",
            tips: ["Do not skip moisturiser; dehydrated skin gets oilier."],
            emptyReason: "No matching products yet. The free tips below still apply.",
            items: [],
          },
        ],
      });
    }
    if (pathname === "/checkins/streak") return json(route, 200, { streak: 6, totalCheckIns: 21 });
    if (pathname === "/checkins/today") return json(route, 200, null);
    if (pathname === "/bounties") return json(route, 200, { bounties: [], totalPoints: 0 });
    if (pathname === "/posts") {
      return json(route, 200, [
        { id: "post1", userId: "u9", title: "My 4-week journey with this moisturiser", content: "Here is how it went", category: "My Story", tags: [], images: [], likes: 342, commentCount: 48, likedByMe: false, bookmarkedByMe: false, createdAt: "2026-11-18T00:00:00Z", authorName: "skinwithriya" },
        { id: "post2", userId: "u8", title: "My acne routine that finally works", content: "Simple and gentle", category: "Products", tags: [], images: [], likes: 120, commentCount: 20, likedByMe: true, bookmarkedByMe: false, createdAt: "2026-11-17T00:00:00Z", authorName: "glowsmith" },
      ]);
    }
    if (pathname === "/products") return json(route, 200, PRODUCTS);
    if (pathname === "/user-products") {
      return json(route, 200, PRODUCTS.slice(0, 3).map((p) => ({
        id: `up-${p.id}`, customName: null, customBrand: null, openedAt: null, expiresAt: null,
        quantityTotal: null, quantityLeft: null, quantityUnit: null, isFinished: false, createdAt: "2026-10-01T00:00:00Z",
        product: { id: p.id, name: p.name, brand: p.brand, category: p.category },
      })));
    }

    if (pathname === "/routines/me") return json(route, 200, state.routines);
    if (pathname === "/routines/limits") {
      return json(route, 200, { isPremium: state.isPremium, limit: state.isPremium ? null : FREE_LIMIT, count: state.routines.length });
    }
    if (pathname === "/routines" && method === "POST") {
      const body = JSON.parse(req.postData() ?? "{}");
      if (!state.isPremium && state.routines.length >= FREE_LIMIT) {
        return json(route, 403, { error: `Free accounts can have ${FREE_LIMIT} routines. Go Premium to add more`, code: "ROUTINE_LIMIT", limit: FREE_LIMIT });
      }
      const created = routine(body.name, body.timeOfDay, body.productIds);
      state.routines.push(created);
      return json(route, 201, created);
    }
    const del = pathname.match(/^\/routines\/([^/]+)$/);
    if (del && method === "DELETE") {
      state.routines = state.routines.filter((r) => r.id !== del[1]);
      return json(route, 200, { success: true });
    }
    const log = pathname.match(/^\/routine-steps\/([^/]+)\/log$/);
    if (log && method === "POST") {
      const body = JSON.parse(req.postData() ?? "{}");
      for (const r of state.routines) for (const s of r.steps) if (s.id === log[1]) s.completed = Boolean(body.completed);
      return json(route, 200, { id: log[1], completedToday: Boolean(body.completed) });
    }

    // Anything not mocked is a gap in the test setup, so fail loudly instead of guessing.
    return json(route, 404, { error: `No mock for ${method} ${pathname}` });
  });

  return state;
}

// Checks the API's status codes and permission rules against a running app.
// Usage: start the app and the seeded database, then run:
//   node scripts/api-check.mjs            (defaults to http://localhost:3000)
//   node scripts/api-check.mjs http://localhost:3100

const BASE = process.argv[2] ?? "http://localhost:3000";
let passed = 0;
let failed = 0;
const count = (ok) => {
  if (ok) passed++;
  else failed++;
};

/** A tiny cookie jar, so each "browser" keeps its own session. */
function client() {
  const jar = new Map();
  const send = async (path, options = {}) => {
    const headers = { ...(options.headers ?? {}), cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; ") };
    const response = await fetch(BASE + path, { redirect: "manual", ...options, headers });
    for (const cookie of response.headers.getSetCookie()) {
      const [pair] = cookie.split(";");
      const index = pair.indexOf("=");
      jar.set(pair.slice(0, index), pair.slice(index + 1));
    }
    return response;
  };
  const json = (path, method, body) =>
    send(path, { method, headers: { "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  const login = async (email, password) => {
    const { csrfToken } = await (await send("/api/auth/csrf")).json();
    await send("/api/auth/callback/credentials", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ csrfToken, email, password }),
    });
  };
  return { send, json, login };
}

async function expectStatus(label, responsePromise, status) {
  const response = await responsePromise;
  const ok = response.status === status;
  count(ok);
  console.log(`${ok ? "PASS" : "FAIL"}  ${String(response.status).padEnd(4)} ${label}${ok ? "" : `  (expected ${status})`}`);
  return response;
}

const guest = client();
const user = client();
const sara = client();
const operator = client();
const admin = client();
await user.login("user@shimaltrails.test", "User@123");
await sara.login("sara@shimaltrails.test", "User@123");
await operator.login("operator@shimaltrails.test", "Operator@123");
await admin.login("admin@shimaltrails.test", "Admin@123");

console.log(`\nChecking ${BASE}\n\n-- Public endpoints`);
const list = await (await expectStatus("GET /api/destinations?q=lake&page=1&limit=5", guest.send("/api/destinations?q=lake&page=1&limit=5"), 200)).json();
console.log(`      ${list.items.length} of ${list.total} destinations, page ${list.page}/${list.totalPages}`);
await expectStatus("GET /api/destinations/hunza-valley", guest.send("/api/destinations/hunza-valley"), 200);
await expectStatus("GET /api/destinations/does-not-exist -> 404", guest.send("/api/destinations/does-not-exist"), 404);
await expectStatus("GET /api/destinations?page=abc -> 400", guest.send("/api/destinations?page=abc"), 400);

console.log("\n-- Not signed in -> 401");
await expectStatus("GET /api/me", guest.send("/api/me"), 401);
await expectStatus("GET /api/itineraries", guest.send("/api/itineraries"), 401);
await expectStatus("POST /api/destinations", guest.json("/api/destinations", "POST", {}), 401);
await expectStatus("GET /api/admin/users", guest.send("/api/admin/users"), 401);

console.log("\n-- Wrong password does not create a session");
const wrong = client();
await wrong.login("user@shimaltrails.test", "not-the-password");
await expectStatus("GET /api/me after a wrong password -> 401", wrong.send("/api/me"), 401);

console.log("\n-- Signed in as a traveller");
const me = await (await expectStatus("GET /api/me", user.send("/api/me"), 200)).json();
const leaked = JSON.stringify(me).toLowerCase().includes("password");
count(!leaked);
console.log(`${leaked ? "FAIL" : "PASS"}       /api/me has no password field`);
await expectStatus("POST /api/destinations as a traveller -> 403", user.json("/api/destinations", "POST", {}), 403);
await expectStatus("GET /api/admin/users as a traveller -> 403", user.send("/api/admin/users"), 403);
await expectStatus("POST /api/itineraries with bad input -> 400", user.json("/api/itineraries", "POST", { title: "" }), 400);
await expectStatus("POST /api/itineraries with malformed JSON -> 400", user.send("/api/itineraries", { method: "POST", headers: { "content-type": "application/json" }, body: "{oops" }), 400);

const created = await (
  await expectStatus(
    "POST /api/itineraries -> 201",
    user.json("/api/itineraries", "POST", {
      title: "API check trip",
      startDate: "2027-07-12",
      startCity: "islamabad",
      travellers: 2,
      tier: "standard",
      stops: [{ slug: "naran-kaghan", nights: 2 }],
    }),
    201,
  )
).json();
const id = created.itinerary.id;
await expectStatus("GET /api/itineraries/:id as the owner", user.send(`/api/itineraries/${id}`), 200);

console.log("\n-- Ownership: another traveller cannot touch it");
await expectStatus("GET /api/itineraries/:id as someone else -> 404", sara.send(`/api/itineraries/${id}`), 404);
await expectStatus("PUT /api/itineraries/:id as someone else -> 404", sara.json(`/api/itineraries/${id}`, "PUT", { ...created.itinerary, title: "Hacked" }), 404);
await expectStatus("DELETE /api/itineraries/:id as someone else -> 404", sara.json(`/api/itineraries/${id}`, "DELETE"), 404);
await expectStatus("DELETE /api/itineraries/:id as the owner", user.json(`/api/itineraries/${id}`, "DELETE"), 200);
await expectStatus("GET it again -> 404", user.send(`/api/itineraries/${id}`), 404);

console.log("\n-- Trip requests are scoped by role");
const mine = (await (await expectStatus("GET /api/trip-requests as Ali", user.send("/api/trip-requests"), 200)).json()).tripRequests;
const hers = (await (await expectStatus("GET /api/trip-requests as Sara", sara.send("/api/trip-requests"), 200)).json()).tripRequests;
const overlap = mine.some((a) => hers.some((b) => a.id === b.id));
count(!overlap);
console.log(`${overlap ? "FAIL" : "PASS"}       each traveller sees only their own requests (${mine.length} and ${hers.length})`);
await expectStatus("GET Sara's request as Ali -> 404", user.send(`/api/trip-requests/${hers[0].id}`), 404);
await expectStatus("GET Sara's (Swat) request as the Gilgit operator -> 404", operator.send(`/api/trip-requests/${hers[0].id}`), 404);
const seen = (await (await expectStatus("GET Ali's request as the Gilgit operator", operator.send(`/api/trip-requests/${mine.find((r) => r.status === "NEW").id}`), 200)).json()).tripRequest;
const hidden = seen.mobile === null && seen.email === null;
count(hidden);
console.log(`${hidden ? "PASS" : "FAIL"}       the operator cannot see the traveller's phone or email before acceptance`);
await expectStatus("POST a quote as a traveller -> 403", user.json(`/api/trip-requests/${mine[0].id}/quotes`, "POST", { pricePkr: 1000, message: "x".repeat(30) }), 403);

console.log("\n-- Signed in as an admin");
const users = await (await expectStatus("GET /api/admin/users", admin.send("/api/admin/users"), 200)).json();
const hashLeak = JSON.stringify(users).includes("passwordHash") || JSON.stringify(users).includes("$2");
count(!hashLeak);
console.log(`${hashLeak ? "FAIL" : "PASS"}       the user list contains no password hashes`);
await expectStatus("POST /api/destinations with bad input -> 400", admin.json("/api/destinations", "POST", { name: "x" }), 400);

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

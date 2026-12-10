import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const source = await readFile(new URL("../backend-client.js", import.meta.url), "utf8");

function createBackend({ config = {}, protocol = "https:", fetch } = {}) {
  const storage = new Map();
  const events = [];
  const context = {
    CustomEvent: class {
      constructor(type, options) {
        this.type = type;
        this.detail = options.detail;
      }
    },
    Date,
    URL,
    URLSearchParams,
    console,
    fetch,
    localStorage: {
      getItem: (key) => storage.get(key) || null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: (key) => storage.delete(key)
    },
    window: {
      GOWAW_SUPABASE_CONFIG: config,
      location: { protocol, origin: "https://gowaw.example", pathname: "/" },
      dispatchEvent: (event) => events.push(event)
    }
  };
  vm.runInNewContext(source, context);
  return { backend: context.window.GOWAWBackend, events, storage };
}

test("sign-in saves the top-level Supabase token response as a session", async () => {
  const { backend, events, storage } = createBackend({
    config: { url: "https://project.supabase.co", publishableKey: "public-key" },
    fetch: async () => ({
      ok: true,
      text: async () => JSON.stringify({
        access_token: "access-token",
        refresh_token: "refresh-token",
        expires_in: 3600,
        user: { id: "customer-1", email: "customer@example.com" }
      })
    })
  });

  const response = await backend.signIn({
    email: "customer@example.com",
    password: "password"
  });

  assert.equal(response.session.access_token, "access-token");
  assert.equal(backend.getUser().email, "customer@example.com");
  assert.equal(JSON.parse(storage.get("go-waw-auth-session-v1")).refresh_token, "refresh-token");
  assert.equal(events.at(-1).type, "gowaw-auth-change");
});

test("email-confirmation signup without tokens does not create a signed-in session", async () => {
  const { backend, storage } = createBackend({
    config: { url: "https://project.supabase.co", publishableKey: "public-key" },
    fetch: async () => ({
      ok: true,
      text: async () => JSON.stringify({
        id: "customer-1",
        email: "customer@example.com",
        confirmation_sent_at: "2026-12-10T00:00:00Z"
      })
    })
  });

  const response = await backend.signUp({
    email: "customer@example.com",
    password: "password",
    displayName: "Customer",
    phone: "",
    accountType: "customer"
  });

  assert.equal(response.session, undefined);
  assert.equal(backend.getSession(), null);
  assert.equal(storage.has("go-waw-auth-session-v1"), false);
});

test("password recovery uses the configured HTTPS redirect in the native app", async () => {
  let requestedUrl;
  const { backend } = createBackend({
    config: {
      url: "https://project.supabase.co",
      publishableKey: "public-key",
      authRedirectUrl: "https://gowaw.example/"
    },
    protocol: "capacitor:",
    fetch: async (url) => {
      requestedUrl = url;
      return { ok: true, text: async () => "" };
    }
  });

  await backend.sendPasswordReset("customer@example.com");

  assert.equal(
    new URL(requestedUrl).searchParams.get("redirect_to"),
    "https://gowaw.example/"
  );
});

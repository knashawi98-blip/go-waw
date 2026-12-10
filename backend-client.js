(() => {
  const config = window.GOWAW_SUPABASE_CONFIG || {};
  const projectUrl = String(config.url || "").replace(/\/+$/, "");
  const publishableKey = String(config.publishableKey || "");
  const configuredRedirectUrl = String(config.authRedirectUrl || "").trim();
  const sessionKey = "go-waw-auth-session-v1";
  let session = readSession();

  function readSession() {
    try {
      const saved = JSON.parse(localStorage.getItem(sessionKey) || "null");
      return saved && typeof saved.access_token === "string" ? saved : null;
    } catch (error) {
      console.error("Could not read the saved sign-in session:", error);
      return null;
    }
  }

  function saveSession(nextSession) {
    session = nextSession;
    try {
      if (nextSession) localStorage.setItem(sessionKey, JSON.stringify(nextSession));
      else localStorage.removeItem(sessionKey);
    } catch (error) {
      session = null;
      console.error("Could not store the sign-in session:", error);
      throw new Error("This browser could not save your sign-in. Check its storage settings and try again.");
    }
    window.dispatchEvent(new CustomEvent("gowaw-auth-change", { detail: session }));
  }

  function requireConfiguration() {
    if (!projectUrl || !publishableKey) {
      throw new Error("Online accounts are not connected yet. GO WaW is still in demo mode.");
    }
  }

  async function rawRequest(path, { method = "GET", body, token, headers = {} } = {}) {
    requireConfiguration();
    const requestHeaders = {
      apikey: publishableKey,
      Authorization: `Bearer ${token || publishableKey}`,
      ...headers
    };
    if (body !== undefined) requestHeaders["Content-Type"] = "application/json";

    const response = await fetch(`${projectUrl}/${path}`, {
      method,
      headers: requestHeaders,
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    const responseText = await response.text();
    let responseBody = null;
    if (responseText) {
      try {
        responseBody = JSON.parse(responseText);
      } catch {
        responseBody = responseText;
      }
    }
    if (!response.ok) {
      const message = responseBody?.msg || responseBody?.message || responseBody?.error_description || responseBody?.error;
      throw new Error(message || `GO WaW service request failed (${response.status}).`);
    }
    return responseBody;
  }

  async function getAccessToken() {
    requireConfiguration();
    if (!session) return null;

    if (Number(session.expires_at || 0) > Math.floor(Date.now() / 1000) + 60) {
      return session.access_token;
    }
    if (!session.refresh_token) {
      saveSession(null);
      return null;
    }

    try {
      const refreshed = await rawRequest("auth/v1/token?grant_type=refresh_token", {
        method: "POST",
        body: { refresh_token: session.refresh_token }
      });
      saveSession({
        ...refreshed,
        expires_at: Math.floor(Date.now() / 1000) + Number(refreshed.expires_in || 3600)
      });
      return refreshed.access_token;
    } catch (error) {
      saveSession(null);
      throw error;
    }
  }

  async function apiRequest(path, options = {}) {
    const token = await getAccessToken();
    if (!token) throw new Error("Sign in to continue.");
    return rawRequest(path, { ...options, token });
  }

  function saveAuthResponse(response) {
    const authSession = response?.session ||
      (typeof response?.access_token === "string" && typeof response?.refresh_token === "string"
        ? response
        : null);
    if (!authSession) return response;
    const nextSession = {
      ...authSession,
      expires_at: authSession.expires_at ||
        Math.floor(Date.now() / 1000) + Number(authSession.expires_in || 3600)
    };
    saveSession(nextSession);
    return { ...response, session: nextSession };
  }

  function getAuthRedirectUrl() {
    if (configuredRedirectUrl) return configuredRedirectUrl;
    if (window.location.protocol === "capacitor:") {
      throw new Error("Set the public website URL in supabase-config.js before using password recovery in the iOS app.");
    }
    return `${window.location.origin}${window.location.pathname}`;
  }

  function recoverSessionFromLink() {
    const fragment = new URLSearchParams(window.location.hash.slice(1));
    if (fragment.get("type") !== "recovery") return false;
    const accessToken = fragment.get("access_token");
    const refreshToken = fragment.get("refresh_token");
    if (!accessToken || !refreshToken) return false;
    saveSession({
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_at: Number(fragment.get("expires_at")) ||
        Math.floor(Date.now() / 1000) + Number(fragment.get("expires_in") || 3600),
      user: null
    });
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
    return true;
  }

  function rpc(name, body) {
    return apiRequest(`rest/v1/rpc/${name}`, { method: "POST", body });
  }

  window.GOWAWBackend = {
    isConfigured: Boolean(projectUrl && publishableKey),
    getSession: () => session,
    getUser: () => session?.user || null,
    clearSession: () => saveSession(null),
    hasRecoveryLink: () => recoverSessionFromLink(),

    async signUp({ email, password, displayName, phone, accountType }) {
      const response = await rawRequest("auth/v1/signup", {
        method: "POST",
        body: {
          email,
          password,
          data: {
            display_name: displayName,
            phone,
            account_type: accountType === "restaurant" ? "restaurant" : "customer"
          }
        }
      });
      return saveAuthResponse(response);
    },

    async signIn({ email, password }) {
      const response = await rawRequest("auth/v1/token?grant_type=password", {
        method: "POST",
        body: { email, password }
      });
      return saveAuthResponse(response);
    },

    async sendPasswordReset(email, redirectTo) {
      const redirect = new URLSearchParams({ redirect_to: redirectTo || getAuthRedirectUrl() });
      return rawRequest(`auth/v1/recover?${redirect}`, {
        method: "POST",
        body: { email, gotrue_meta_security: {} }
      });
    },

    async updatePassword(password) {
      return apiRequest("auth/v1/user", {
        method: "PUT",
        body: { password }
      });
    },

    async getCurrentUser() {
      if (!session) return null;
      const user = await apiRequest("auth/v1/user");
      saveSession({ ...session, user });
      return user;
    },

    async signOut() {
      if (!session) return;
      let logoutError;
      try {
        await rawRequest("auth/v1/logout", { method: "POST", token: await getAccessToken() });
      } catch (error) {
        logoutError = error;
      } finally {
        saveSession(null);
      }
      if (logoutError) throw logoutError;
    },

    async loadRestaurants() {
      const query = new URLSearchParams({
        select: "id,name,category,neighborhood,delivery_fee,status,menu_items(id,name,price,is_available)",
        status: "eq.approved",
        order: "name.asc"
      });
      const rows = await rawRequest(`rest/v1/restaurants?${query}`);
      return rows.map((row) => ({
        ...row,
        delivery_fee: Number(row.delivery_fee),
        menuItems: (row.menu_items || []).filter((item) => item.is_available)
          .map(({ id, name, price }) => ({ id, name, price: Number(price) }))
      }));
    },

    async loadMyRestaurants() {
      const user = session?.user;
      if (!user) return [];
      const query = new URLSearchParams({
        select: "id,name,category,neighborhood,delivery_fee,status,menu_items(id,name,price,is_available)",
        owner_id: `eq.${user.id}`,
        order: "created_at.desc"
      });
      const rows = await apiRequest(`rest/v1/restaurants?${query}`);
      return rows.map((row) => ({
        ...row,
        delivery_fee: Number(row.delivery_fee),
        menuItems: (row.menu_items || []).map(({ id, name, price, is_available }) => ({
          id,
          name,
          price: Number(price),
          is_available
        }))
      }));
    },

    async loadPendingRestaurants() {
      const query = new URLSearchParams({
        select: "id,name,category,neighborhood,delivery_fee,status",
        status: "eq.pending",
        order: "created_at.asc"
      });
      return apiRequest(`rest/v1/restaurants?${query}`);
    },

    isAdmin() {
      return rpc("is_go_waw_admin", {});
    },

    reviewRestaurantApplication(restaurantId, approved) {
      return rpc("review_restaurant_application", {
        p_restaurant_id: restaurantId,
        p_approved: approved
      });
    },

    async loadMyOrders() {
      const query = new URLSearchParams({
        select: "id,restaurant_id,restaurant_name,customer_id,customer_name,customer_phone,delivery_neighborhood,delivery_address,notes,status,subtotal,delivery_fee,total,currency,created_at,order_items(id,item_name,unit_price,quantity)",
        order: "created_at.desc",
        limit: "100"
      });
      return apiRequest(`rest/v1/orders?${query}`);
    },

    applyRestaurant({ name, category, neighborhood, phone, deliveryFee, menuItems }) {
      return rpc("apply_restaurant", {
        p_name: name,
        p_category: category,
        p_neighborhood: neighborhood,
        p_contact_phone: phone,
        p_delivery_fee: deliveryFee,
        p_menu_items: menuItems
      });
    },

    replaceRestaurantMenu(restaurantId, deliveryFee, menuItems) {
      return rpc("replace_restaurant_menu", {
        p_restaurant_id: restaurantId,
        p_delivery_fee: deliveryFee,
        p_menu_items: menuItems
      });
    },

    placeCashOrder({ restaurantId, neighborhood, address, phone, notes, items }) {
      return rpc("place_cash_order", {
        p_restaurant_id: restaurantId,
        p_delivery_neighborhood: neighborhood,
        p_delivery_address: address,
        p_customer_phone: phone,
        p_notes: notes,
        p_items: items
      });
    },

    updateOrderStatus(orderId, status) {
      return rpc("update_order_status", {
        p_order_id: orderId,
        p_next_status: status
      });
    },

    async deleteAccount() {
      const token = await getAccessToken();
      if (!token) throw new Error("Sign in again before deleting your account.");
      return rawRequest("functions/v1/delete-account", {
        method: "POST",
        token,
        body: {}
      });
    }
  };
})();

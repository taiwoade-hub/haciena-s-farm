import express from "express";
import fs from "fs";
import http from "http";
import path from "path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { registerDatabaseRoutes } from "./database";

const DB_FILE = path.resolve(process.cwd(), "server", "data", "hadienas-db.json");

describe("Hacienda's Farm real auth isolation & admin-user sync", () => {
  let server: http.Server;
  let baseUrl: string;
  let originalDbContent: string | null = null;

  beforeAll(async () => {
    if (fs.existsSync(DB_FILE)) {
      originalDbContent = fs.readFileSync(DB_FILE, "utf-8");
      fs.unlinkSync(DB_FILE);
    }

    const app = express();
    app.use(express.json({ limit: "10mb" }));
    registerDatabaseRoutes(app);

    server = http.createServer(app);
    await new Promise<void>((resolve) => {
      server.listen(0, "127.0.0.1", () => resolve());
    });
    const addr = server.address();
    if (!addr || typeof addr === "string") throw new Error("Failed to bind test server");
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    if (originalDbContent !== null) {
      fs.writeFileSync(DB_FILE, originalDbContent, "utf-8");
    } else if (fs.existsSync(DB_FILE)) {
      fs.unlinkSync(DB_FILE);
    }
  });

  it("enforces admin-only access and keeps customer & admin accounts in live sync", async () => {
    // 1. Guest can read catalog, gets zero private orders/inquiries
    const guestStoreRes = await fetch(`${baseUrl}/api/store`);
    expect(guestStoreRes.status).toBe(200);
    const guestStore = await guestStoreRes.json();
    expect(guestStore.store.products.length).toBeGreaterThan(0);
    expect(guestStore.store.siteSettings.supportEmail).toBe("animalhaciendafarm@gmail.com");
    expect(guestStore.store.orders).toHaveLength(0);
    expect(guestStore.store.inquiries).toHaveLength(0);

    // 2. Public signup ALWAYS creates role: "user" even if role: "admin" is injected
    const signupRes = await fetch(`${baseUrl}/api/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Ada Obi",
        email: "ada.obi@example.com",
        phone: "08091234567",
        password: "password123",
        role: "admin",
      }),
    });
    expect(signupRes.status).toBe(200);
    const signupData = await signupRes.json();
    expect(signupData.user.role).toBe("user");
    const customerToken: string = signupData.token;

    // 3. Customer CANNOT log into admin endpoint, list users, or mutate store
    const badAdminLogin = await fetch(`${baseUrl}/api/auth/admin-login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "ada.obi@example.com",
        password: "password123",
        accessKey: "HF-OBADORE-9472",
      }),
    });
    expect(badAdminLogin.status).toBe(403);

    const badUsers = await fetch(`${baseUrl}/api/users`, {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    expect(badUsers.status).toBe(403);

    const badStorePut = await fetch(`${baseUrl}/api/store`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${customerToken}`,
      },
      body: JSON.stringify({ store: guestStore.store }),
    });
    expect(badStorePut.status).toBe(403);

    // 4. Customer places an order (even with tampered client total/unitPrice -> server recomputes authoritatively)
    const sampleProduct = guestStore.store.products[0];
    const zone0 = guestStore.store.deliveryZones[0];
    const orderRes = await fetch(`${baseUrl}/api/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${customerToken}`,
      },
      body: JSON.stringify({
        order: {
          orderId: "HCF-999111",
          createdAt: new Date().toISOString(),
          customer: {
            fullName: "Ada Obi",
            phone: "08091234567",
            email: "ada.obi@example.com",
            address: "18, Oyetunde Adeboyege St., Obadore",
            cityLga: "Obadore",
            state: "Lagos State",
            deliverySlot: "Morning Dispatch",
          },
          items: [
            {
              cartItemId: `${sampleProduct.id}__whole__`,
              product: sampleProduct,
              quantity: 2,
              unitPrice: 1, // Tampered price
            },
          ],
          cartCount: 2,
          subtotal: 2, // Tampered subtotal
          deliveryFee: 0,
          discountAmount: 0,
          total: 2, // Tampered total
          deliveryZone: zone0,
          paymentMethod: "Cash / POS on Delivery",
          paymentStatus: "Delivered", // Tampered status
        },
      }),
    });
    expect(orderRes.status).toBe(200);
    const createdOrderData = await orderRes.json();
    expect(createdOrderData.order.subtotal).toBe(sampleProduct.price * 2);
    expect(createdOrderData.order.total).toBe(sampleProduct.price * 2 + zone0.price);
    expect(createdOrderData.order.paymentStatus).toBe("Payment Confirmed");

    // Customer sees ONLY their own order
    const custStoreRes = await fetch(`${baseUrl}/api/store`, {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    const custStore = await custStoreRes.json();
    expect(custStore.store.orders).toHaveLength(1);
    expect(custStore.store.orders[0].orderId).toBe("HCF-999111");

    // 5. Real Admin CANNOT sign in without valid security access key
    const missingKeyRes = await fetch(`${baseUrl}/api/auth/admin-login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "animalhaciendafarm@gmail.com",
        password: "Hacienda@2026",
        accessKey: "WRONG-KEY",
      }),
    });
    expect(missingKeyRes.status).toBe(401);

    // Real Admin logs in with admin credentials + security access key
    const adminLoginRes = await fetch(`${baseUrl}/api/auth/admin-login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "animalhaciendafarm@gmail.com",
        password: "Hacienda@2026",
        accessKey: "HF-OBADORE-9472",
      }),
    });
    expect(adminLoginRes.status).toBe(200);
    const adminData = await adminLoginRes.json();
    expect(adminData.user.role).toBe("admin");
    const adminToken: string = adminData.token;

    // 6. Admin sees newly registered customer AND newly placed order immediately
    const adminUsersRes = await fetch(`${baseUrl}/api/users`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(adminUsersRes.status).toBe(200);
    const adminUsers = await adminUsersRes.json();
    expect(adminUsers.users.some((u: any) => u.email === "ada.obi@example.com")).toBe(true);

    const adminStoreRes = await fetch(`${baseUrl}/api/store`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const adminStore = await adminStoreRes.json();
    expect(adminStore.store.orders.some((o: any) => o.orderId === "HCF-999111")).toBe(true);

    // 7. Admin updates order status to "Out for Delivery" -> Customer immediately sees it
    const updatedOrders = adminStore.store.orders.map((o: any) =>
      o.orderId === "HCF-999111" ? { ...o, paymentStatus: "Out for Delivery" } : o
    );
    const adminPutRes = await fetch(`${baseUrl}/api/store`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        store: { ...adminStore.store, orders: updatedOrders },
      }),
    });
    expect(adminPutRes.status).toBe(200);

    const custStoreAfterRes = await fetch(`${baseUrl}/api/store`, {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    const custStoreAfter = await custStoreAfterRes.json();
    expect(custStoreAfter.store.orders[0].paymentStatus).toBe("Out for Delivery");

    // 8. Customer CANNOT tamper with bank/siteSettings via PUT /api/store
    const tamperBankRes = await fetch(`${baseUrl}/api/store`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${customerToken}`,
      },
      body: JSON.stringify({
        store: {
          siteSettings: {
            ...adminStore.store.siteSettings,
            bankName: "Hacked Bank",
            accountNumber: "0000000000",
          },
        },
      }),
    });
    expect(tamperBankRes.status).toBe(403);

    // 9. Nobody (not even admin) can promote a regular user to admin via PATCH /api/users/:id/role
    const customerRecord = adminUsers.users.find((u: any) => u.email === "ada.obi@example.com");
    const promoteRes = await fetch(`${baseUrl}/api/users/${customerRecord.id}/role`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ role: "admin" }),
    });
    expect(promoteRes.status).toBe(403);

    // 10. Customer CANNOT create an admin account
    const custCreateAdminRes = await fetch(`${baseUrl}/api/admin/create-admin`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${customerToken}`,
      },
      body: JSON.stringify({
        name: "Rogue Admin",
        email: "rogue@example.com",
        password: "Password123!",
      }),
    });
    expect(custCreateAdminRes.status).toBe(403);

    // 11. Admin CAN create the 2nd admin account, and CANNOT create a 3rd admin (max 2)
    const secondAdminRes = await fetch(`${baseUrl}/api/admin/create-admin`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: "Second Farm Admin",
        email: "ops2@haciendasfarm.com",
        phone: "09162423415",
        password: "StrongPassword!2026",
      }),
    });
    expect(secondAdminRes.status).toBe(200);

    const thirdAdminRes = await fetch(`${baseUrl}/api/admin/create-admin`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        name: "Third Admin Blocked",
        email: "ops3@haciendasfarm.com",
        password: "StrongPassword!2026",
      }),
    });
    expect(thirdAdminRes.status).toBe(403);
  });
});

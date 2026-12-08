// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startReplayServer, type ReplayServer } from "../../../helpers/systemBackend/replayServer";

const appUrl = "http://localhost:5199";
const appOrigin = appUrl;

describe("Replay-Server", () => {
	let server: ReplayServer;

	beforeAll(async () => {
		server = await startReplayServer();
		server.setAppUrl(appUrl);
	});

	afterAll(async () => {
		await server.close();
	});

	it("antwortet mit Status und Body aus dem Mitschnitt", async () => {
		const response = await fetch(`${server.url}/getLoginUrl`);
		expect(response.status).toBe(200);
		// Die Anmeldeadresse zeigt auf den Replay-Server, nicht auf das aufgezeichnete Backend.
		expect(await response.json()).toBe(`${server.url}/login`);

		const list = await fetch(`${server.url}/getProcessListById?param=template%3Dtrue`);
		expect(list.status).toBe(200);
		expect(Array.isArray(await list.json())).toBe(true);
	});

	it("beantwortet unbekannte Anfragen mit 404 und merkt sie sich lesbar", async () => {
		const response = await fetch(`${server.url}/gibtEsNicht?x=1`);
		expect(response.status).toBe(404);
		// Gleiche Methode und Pfad, aber andere Query als aufgezeichnet: ebenfalls unbekannt.
		await fetch(`${server.url}/getProcessListById?param=template%3Dgibtsnicht`);

		const unknown = server.unknownRequests();
		expect(unknown).toContainEqual(expect.objectContaining({ method: "GET", path: "/gibtEsNicht", query: "x=1" }));
		expect(unknown).toContainEqual(expect.objectContaining({ path: "/getProcessListById", query: "param=template%3Dgibtsnicht" }));
		expect(server.describeUnknownRequests()).toContain("GET /gibtEsNicht?x=1");
	});

	it("macht Tabellenabfragen mit lesbarem Filter in der Liste unbekannter Anfragen kenntlich", async () => {
		const filter = Buffer.from(JSON.stringify({ suche: "xyz" })).toString("base64");
		const query = `query=${encodeURIComponent(`table=patients&filter=${filter}`)}`;
		await fetch(`${server.url}/getPatientList?${query}`);

		const entry = server.unknownRequests().find((item) => item.path === "/getPatientList");
		expect(entry?.filter).toEqual({ suche: "xyz" });
		expect(server.describeUnknownRequests()).toContain('"suche":"xyz"');
	});

	it("meldet an: erst 401, Login setzt das Cookie und leitet zur App um, danach 200", async () => {
		const anonymous = await fetch(`${server.url}/isAuthenticated`);
		expect(anonymous.status).toBe(401);
		expect(await anonymous.json()).toEqual(expect.objectContaining({ userMessage: expect.any(String) }));

		const login = await fetch(`${server.url}/login`, { redirect: "manual" });
		expect(login.status).toBe(303);
		expect(login.headers.get("location")).toBe(`${appUrl}/`);
		const cookie = (login.headers.get("set-cookie") ?? "").split(";")[0];
		expect(cookie).toBe("replay-login=1");
		expect(login.headers.get("set-cookie")).toMatch(/SameSite=Lax/i);
		expect(login.headers.get("set-cookie")).toMatch(/Path=\//);

		// Ohne Cookie weiter 401, mit Cookie 200 und aufgezeichnetem Body.
		expect((await fetch(`${server.url}/isAuthenticated`)).status).toBe(401);
		const authenticated = await fetch(`${server.url}/isAuthenticated`, { headers: { cookie } });
		expect(authenticated.status).toBe(200);
		expect(await authenticated.json()).toEqual(expect.objectContaining({ authenticated: true }));
	});

	it("beantwortet Abmeldung sinngemäß und löscht das Cookie", async () => {
		const address = await (await fetch(`${server.url}/getLogoutUrl`)).json();
		expect(typeof address).toBe("string");
		const logout = await fetch(`${server.url}/getlogout`, { headers: { cookie: "replay-login=1" } });
		expect(logout.status).toBe(200);
		expect(logout.headers.get("set-cookie")).toMatch(/replay-login=;.*(Max-Age=0|Expires=)/i);
	});

	it("setzt CORS-Header mit Credentials und beantwortet Preflight", async () => {
		const response = await fetch(`${server.url}/isAuthenticated`, { headers: { origin: appOrigin } });
		expect(response.headers.get("access-control-allow-origin")).toBe(appOrigin);
		expect(response.headers.get("access-control-allow-credentials")).toBe("true");

		const preflight = await fetch(`${server.url}/getPatientList`, {
			method: "OPTIONS",
			headers: {
				origin: appOrigin,
				"access-control-request-method": "GET",
				"access-control-request-headers": "content-type",
			},
		});
		expect(preflight.status).toBe(204);
		expect(preflight.headers.get("access-control-allow-origin")).toBe(appOrigin);
		expect(preflight.headers.get("access-control-allow-credentials")).toBe("true");
		expect(preflight.headers.get("access-control-allow-methods")).toMatch(/GET/);
		expect(preflight.headers.get("access-control-allow-headers")).toMatch(/content-type/i);
	});
});

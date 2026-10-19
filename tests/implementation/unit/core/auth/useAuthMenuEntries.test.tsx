import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { AuthProvider, useAuthMenuEntries, type AuthState } from "../../../../../src/core";
import { fakeAuth } from "../../../../helpers/fakeAuth";

function setup(state: AuthState) {
	const auth = fakeAuth(state);
	const wrapper = ({ children }: { children: ReactNode }) => <AuthProvider auth={auth}>{children}</AuthProvider>;
	return { auth, ...renderHook(() => useAuthMenuEntries(), { wrapper }) };
}

describe("auth: menu entries", () => {
	it("offers the logout to a logged-in user", () => {
		const { result } = setup("authenticated");

		expect(result.current).toEqual([expect.objectContaining({ owner: "core", name: "logout", title: "auth.logout" })]);
	});

	it("offers the login to a user who is not logged in", () => {
		const { result } = setup("unauthenticated");

		expect(result.current).toEqual([expect.objectContaining({ owner: "core", name: "login", title: "auth.login" })]);
	});

	it("offers nothing while the state of the login is unknown", () => {
		const { result } = setup("unknown");

		expect(result.current).toEqual([]);
	});

	it("starts the login or the logout when the entry is chosen", () => {
		const { auth, result } = setup("unauthenticated");
		result.current[0]!.onSelect();
		expect(auth.login).toHaveBeenCalledOnce();

		const logout = setup("authenticated");
		logout.result.current[0]!.onSelect();
		expect(logout.auth.logout).toHaveBeenCalledOnce();
	});

	it("follows the state of the login", () => {
		const { auth, result } = setup("authenticated");

		act(() => auth.unauthorized());

		expect(result.current.map((entry) => entry.name)).toEqual(["login"]);
	});
});

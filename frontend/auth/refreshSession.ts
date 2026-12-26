import { fetchDiscoveryAsync, refreshAsync } from "expo-auth-session";
import { saveSession, loadSession, clearSession } from "./sessionStorage";

export async function refreshSession(refreshToken:string) {
    const issuer = process.env.EXPO_PUBLIC_AUTHENTIK_ISSUER;

    if (!issuer) {
        throw new Error("Authentik issuer is missing");
    }

    const clientId = process.env.EXPO_PUBLIC_AUTHENTIK_CLIENT_ID;

    if (!clientId) {
        throw new Error("Authentik client ID is missing");
    }

    const discovery = await fetchDiscoveryAsync(issuer);

    const refreshConfig = {
        clientId,
        refreshToken
    }

    const tokens = await refreshAsync(refreshConfig, discovery);

    await saveSession(tokens, refreshToken)

    return tokens.accessToken
}

async function resolveAccessToken(): Promise<string | null> {
    const session = await loadSession();
    const now = Math.floor(Date.now() / 1000);
    const expiresAt = Number(session.expiresAt);

    if (session.accessToken && expiresAt > now + 60) {
        return session.accessToken
    }

    if (session.refreshToken) {
        try {
            return await refreshSession(session.refreshToken);
        } catch (error) {
            if (error instanceof Error && "code" in error && error.code === "invalid_grant") {
                await clearSession();
                return null;
            }

            throw error;
        }
    }

    await clearSession();

    return null;
}

let pendingAccessToken: Promise<string | null> | null = null;

let pendingSignOut: Promise<void> | null = null;

export function getValidAccessToken(): Promise<string | null> {
    if (pendingSignOut) {
        return Promise.resolve(null);
    }
    if (pendingAccessToken) {
        return pendingAccessToken;
    }

    pendingAccessToken = resolveAccessToken().finally(() => {
        pendingAccessToken = null;
    });

    return pendingAccessToken;
}

async function finishSignOut(): Promise<void> {
    if (pendingAccessToken) {
        try {
            await pendingAccessToken;
        } catch {
            // Continue signing out even if renewal failed.
        }
    }

    await clearSession();
}

export function endSession(): Promise<void> {
    if (pendingSignOut) {
        return pendingSignOut;
    }

    pendingSignOut = finishSignOut().finally(() => {
        pendingSignOut = null;
    });

    return pendingSignOut;
}
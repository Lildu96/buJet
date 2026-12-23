import { TokenResponse } from "expo-auth-session";
import * as SecureStore from "expo-secure-store"

export async function saveSession(tokens:TokenResponse) {
    await SecureStore.setItemAsync("bujet_access_token", tokens.accessToken);
    if (tokens.refreshToken) {
        await SecureStore.setItemAsync("bujet_refresh_token", tokens.refreshToken);
    } else {
        await SecureStore.deleteItemAsync("bujet_refresh_token")
    }

    if (tokens.expiresIn !== undefined) {
        const expiresAt = tokens.issuedAt+tokens.expiresIn
        await SecureStore.setItemAsync("bujet_expires_at", String(expiresAt))
    } else {
        await SecureStore.deleteItemAsync("bujet_expires_at")
    }
}

export async function loadSession() {
    const accessToken = await SecureStore.getItemAsync("bujet_access_token");
    const refreshToken = await SecureStore.getItemAsync("bujet_refresh_token");
    const expiresAt = await SecureStore.getItemAsync("bujet_expires_at");

    return { accessToken, refreshToken, expiresAt }
}

export async function clearSession() {
    await SecureStore.deleteItemAsync("bujet_access_token");
    await SecureStore.deleteItemAsync("bujet_refresh_token");
    await SecureStore.deleteItemAsync("bujet_expires_at");
}
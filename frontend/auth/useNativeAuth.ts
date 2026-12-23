import { useAutoDiscovery, makeRedirectUri, useAuthRequest, ResponseType, exchangeCodeAsync } from "expo-auth-session";

export function useNativeAuth() {
    const issuer = process.env.EXPO_PUBLIC_AUTHENTIK_ISSUER;
    if (!issuer) {
        throw new Error("Authentik issuer is missing");
    }
    const discovery = useAutoDiscovery(issuer);

    const clientId = process.env.EXPO_PUBLIC_AUTHENTIK_CLIENT_ID;
    if (!clientId) {
        throw new Error("Authentik client ID is missing");
    }
    const redirectOptions = {
        scheme: "com.lildu.bujet",
        path: "oauth/callback"
    };
    const redirectUri = makeRedirectUri(redirectOptions);

    const authRequestConfig = {
        clientId: clientId,
        redirectUri: redirectUri,
        responseType: ResponseType.Code,
        usePKCE: true,
        scopes: ["openid", "profile", "offline_access"]
    };
    const [request, response, promptAsync] = useAuthRequest(
        authRequestConfig,
        discovery
    );

    async function signIn() {
        if (!request || !discovery) {
            return;
        };
        const result = await promptAsync()

        console.log(result.type);
        
        if (result.type !== "success"){
            return;
        };
        const code = result.params.code;

        const codeVerifier = request.codeVerifier;

        if (!code || !codeVerifier) {
            throw new Error("Missing authorization code or PKCE verifier")
        };

        const tokenRequestConfig = {
            clientId: authRequestConfig.clientId,
            code: code,
            redirectUri: redirectUri,
            extraParams: {
                code_verifier: codeVerifier
            }
        }
        console.log("Token endpoint:", discovery.tokenEndpoint);
        const tokenResponse = await exchangeCodeAsync(
            tokenRequestConfig,
            discovery
        );

        return tokenResponse
    }
    
    return { discovery, clientId, redirectUri, signIn, request };

}
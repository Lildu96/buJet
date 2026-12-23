export function redirectSystemPath({ path }: { path: string }) {
    const route = path.split("?")[0];

    if (
        route === "com.lildu.bujet://oauth/callback" ||
        route === "com.lildu.bujet:///oauth/callback" ||
        route === "/oauth/callback"
    ) {
        return "/";
    }

    return path;
}
import { Platform } from "react-native";
import { getValidAccessToken, endSession } from "@/auth/refreshSession";

const API_URL = process.env.EXPO_PUBLIC_API_URL;
export default API_URL;

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
    const headers = new Headers(options.headers);

    if (Platform.OS === "android") {
        const accessToken = await getValidAccessToken();

        if (!accessToken) {
            throw new Error("Authentication required");
        }

        const isLocalDevelopment = __DEV__ && API_URL === "http://127.0.0.1:8000";
        const isHttps = API_URL?.startsWith("https://");

        if (!isLocalDevelopment && !isHttps) {
            throw new Error("Android API requires HTTPS");
        }

        const authorization = "Bearer " + accessToken;
        headers.set("Authorization", authorization)
    }

    const requestOptions: RequestInit = {
        ...options,
        headers
    };

    const requestURL = `${API_URL}${endpoint}`;

    const response = await fetch(requestURL, requestOptions);

    if (Platform.OS === "android" && response.status === 401) {
        await endSession();
    }

    return response;
}

export async function getLibrary() {
    const response = await apiFetch("/library");

    if (!response.ok) {
        throw new Error("Failed to load library");
    }

    return await response.json();
}

export async function getAccounts() {
    const response = await apiFetch("/accounts");

    if (!response.ok) {
        throw new Error("Failed to load accounts");
    }

    return await response.json();
}

export async function resetData() {
    const response = await fetch(`${API_URL}/reset-data`, {
        method: "POST",
    });

    if(!response.ok){
        throw new Error("Failed to reset data");
    }

    const data = await response.json();
    console.log(data);

    return data
}

type ExpenseData = {
    amount: number;
    description: string;
    account: string;
    category: string;
    recurring: boolean;
    dayOfMonth: number | null;
    createdAt: string;
}

type IncomeData = {
    amount: number;
    category: string;
    account: string;
    recurring: boolean;
    dayOfMonth: number | null;
    createdAt: string;
}

export async function addIncome(income: IncomeData) {
    const response = await apiFetch("/income", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(income),
    });

    if (!response.ok) {
        throw new Error("Failed to add income");
    }
    const data = await response.json();
    return data
}

export async function addExpense(expense: ExpenseData) {
    const response = await apiFetch("/expenses", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(expense),
    });

    if (!response.ok) {
        throw new Error("Failed to add expense");
    }

    const data = await response.json();
    return data
}
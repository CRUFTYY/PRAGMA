import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

/** Elimina prefijos de exchange para display (BINANCE:, NYSE:, NASDAQ:, etc.) */
export function cleanSymbol(symbol: string): string {
    return symbol.replace(/^[A-Z0-9]+:/, '')
}

export function getURL() {
    // 1. If in browser, use current origin
    if (typeof window !== 'undefined' && window.location.origin) {
        return window.location.origin + '/';
    }

    // 2. Fallback for server-side / build-time
    let url =
        process?.env?.NEXT_PUBLIC_SITE_URL ??
        process?.env?.NEXT_PUBLIC_VERCEL_URL ?? // Automatically set by Vercel.
        'http://localhost:3000/';

    // Make sure to include `https://` when not localhost.
    url = url.includes('http') ? url : `https://${url}`;
    // Make sure to include a trailing `/`.
    url = url.charAt(url.length - 1) === '/' ? url : `${url}/`;
    return url;
}

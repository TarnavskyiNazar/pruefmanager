
export interface ApiErrorDetail {
    field: string;
    message: string;
}

interface ApiErrorResponse {
    error?: string;
    details?: ApiErrorDetail[];
}

export class ApiError extends Error {
    constructor(
        message: string,
        public readonly status: number,
        public readonly details: ApiErrorDetail[] = []
    ) {
        super(message);
        this.name = "ApiError";
    }
}

export async function apiRequest<T>(
    url: string,
    options: RequestInit = {}
): Promise<T> {
    const headers = new Headers(options.headers);

    headers.set("Accept", "application/json");

    if (options.body && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }

    let response: Response;

    try {
        response = await fetch(url, {
            ...options,
            headers,
            cache: "no-store",
        });
    } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
            throw error;
        }

        throw new ApiError(
            "Keine Verbindung zum Server möglich.",
            0
        );
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        const errorData = data as ApiErrorResponse | null;

        throw new ApiError(
            errorData?.error ??
                "Ein unerwarteter Fehler ist aufgetreten.",
            response.status,
            errorData?.details ?? []
        );
    }

    if (data === null) {
        throw new ApiError(
            "Ungültige Antwort vom Server.",
            response.status
        );
    }

    return data as T;
}

const REQUEST_TIMEOUT = 15000;

export class ApiError extends Error {
    readonly status: number;
    readonly code: string | null;

    constructor(status: number, code: string | null = null) {
        super(`Request failed with status ${status}`);
        this.status = status;
        this.code = code;
    }
}

const apiUrl = (path: string) => `${import.meta.env.VITE_API_URL}${path}`;

const problemCodeOf = async (response: Response) => {
    const problem = await response.json().catch(() => null);
    return problem?.properties?.code ?? null;
};

const send = async <T>(path: string, init: RequestInit = {}): Promise<T> => {
    const response = await fetch(apiUrl(path), {...init, signal: AbortSignal.timeout(REQUEST_TIMEOUT)});
    if (!response.ok) {
        throw new ApiError(response.status, await problemCodeOf(response));
    }
    return response.json();
};

const sendChange = async <T>(method: "POST" | "PUT", path: string, body?: unknown): Promise<T> => {
    const {token} = await send<{token: string}>("/auth/csrf");
    return send<T>(path, {
        method,
        headers: {"Content-Type": "application/json", "X-XSRF-TOKEN": token},
        body: body === undefined ? undefined : JSON.stringify(body),
    });
};

export const apiGet = <T>(path: string) => send<T>(path);

export const apiPost = <T>(path: string, body?: unknown) => sendChange<T>("POST", path, body);

export const apiPut = <T>(path: string, body: unknown) => sendChange<T>("PUT", path, body);

export const statusOf = (error: unknown) => error instanceof ApiError ? error.status : null;

export const codeOf = (error: unknown) => error instanceof ApiError ? error.code : null;

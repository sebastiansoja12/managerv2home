import type {Language} from "../i18n/translations";

export type NewsItem = {
    newsId: {value: string};
    title: string;
    body: string;
    publishedAt: string;
};

export type NewsPage = {
    items: NewsItem[];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
};

export class NewsNotFoundError extends Error {}

const REQUEST_TIMEOUT = 8000;

const get = async <T>(path: string, params: Record<string, string>): Promise<T> => {
    const response = await fetch(`${import.meta.env.VITE_API_URL}/public/news${path}?${new URLSearchParams(params)}`, {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT),
    });
    if (response.status === 404) {
        throw new NewsNotFoundError();
    }
    if (!response.ok) {
        throw new Error(`News request failed with status ${response.status}`);
    }
    return response.json();
};

export const fetchNews = (language: Language, page: number, size: number) => (
    get<NewsPage>("", {language: language.toUpperCase(), page: String(page), size: String(size)})
);

export const fetchNewsItem = (newsId: string, language: Language) => (
    get<NewsItem>(`/${encodeURIComponent(newsId)}`, {language: language.toUpperCase()})
);

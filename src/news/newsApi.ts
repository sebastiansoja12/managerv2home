import {ApiError, apiGet} from "../api/apiClient";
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

const query = (params: Record<string, string>) => new URLSearchParams(params).toString();

export const fetchNews = (language: Language, page: number, size: number) => (
    apiGet<NewsPage>(`/public/news?${query({language: language.toUpperCase(), page: String(page), size: String(size)})}`)
);

export const fetchNewsItem = (newsId: string, language: Language) => (
    apiGet<NewsItem>(`/public/news/${encodeURIComponent(newsId)}?${query({language: language.toUpperCase()})}`)
        .catch((error: unknown) => {
            throw error instanceof ApiError && [400, 404].includes(error.status) ? new NewsNotFoundError() : error;
        })
);

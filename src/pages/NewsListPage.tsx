import {useCallback, useEffect, useRef, useState} from "react";
import {usePageTitle} from "../components/usePageTitle";
import {useLanguage} from "../i18n/LanguageProvider";
import {fetchNews, type NewsItem} from "../news/newsApi";
import NewsCard from "../news/NewsCard";

const PAGE_SIZE = 10;

type LoadState = "loading" | "ready" | "error";

export default function NewsListPage() {
    const {language, texts} = useLanguage();
    const [items, setItems] = useState<NewsItem[]>([]);
    const [nextPage, setNextPage] = useState(0);
    const [hasMore, setHasMore] = useState(false);
    const [state, setState] = useState<LoadState>("loading");
    const latestRequest = useRef(0);
    usePageTitle(texts.news.pageTitle);

    const load = useCallback((page: number) => {
        const request = ++latestRequest.current;
        setState("loading");
        fetchNews(language, page, PAGE_SIZE)
            .then((result) => {
                if (request !== latestRequest.current) {
                    return;
                }
                setItems((current) => page === 0 ? result.items : [
                    ...current,
                    ...result.items.filter((item) => current.every((shown) => shown.newsId.value !== item.newsId.value)),
                ]);
                setNextPage(page + 1);
                setHasMore(page + 1 < result.totalPages);
                setState("ready");
            })
            .catch(() => request === latestRequest.current && setState("error"));
    }, [language]);

    useEffect(() => {
        setItems([]);
        setNextPage(0);
        setHasMore(false);
        load(0);
        return () => {
            latestRequest.current++;
        };
    }, [load]);

    return (
        <section className="mx-auto w-full max-w-3xl px-5 py-12">
            <h1 className="mb-6 text-3xl font-semibold tracking-tight">{texts.news.pageTitle}</h1>
            <div className="grid gap-4">
                {items.map((item) => <NewsCard item={item} key={item.newsId.value} level="h2"/>)}
            </div>
            <div aria-live="polite" className="mt-6">
                {state === "loading" ? <p className="text-muted">{texts.news.loading}</p> : null}
                {state === "ready" && !items.length ? <p className="text-muted">{texts.news.empty}</p> : null}
                {state === "error" ? <p className="mb-3 text-danger">{texts.news.error}</p> : null}
            </div>
            {state === "error" || (state === "ready" && hasMore) ? (
                <button className="h-11 rounded-xl border border-line-strong bg-card px-5 font-medium hover:border-primary" onClick={() => load(nextPage)} type="button">
                    {state === "error" ? texts.news.retry : texts.news.more}
                </button>
            ) : null}
        </section>
    );
}

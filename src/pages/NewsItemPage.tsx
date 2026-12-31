import {useCallback, useEffect, useRef, useState} from "react";
import {Link, useParams} from "react-router-dom";
import {usePageTitle} from "../components/usePageTitle";
import {useLanguage} from "../i18n/LanguageProvider";
import {fetchNewsItem, type NewsItem, NewsNotFoundError} from "../news/newsApi";
import NewsDate from "../news/NewsDate";

type LoadState = "loading" | "ready" | "missing" | "error";

export default function NewsItemPage() {
    const {newsId = ""} = useParams();
    const {language, texts} = useLanguage();
    const [item, setItem] = useState<NewsItem | null>(null);
    const [state, setState] = useState<LoadState>("loading");
    const latestRequest = useRef(0);
    usePageTitle(item?.title ?? texts.news.pageTitle);

    const load = useCallback(() => {
        const request = ++latestRequest.current;
        setState("loading");
        setItem(null);
        fetchNewsItem(newsId, language)
            .then((loaded) => {
                if (request === latestRequest.current) {
                    setItem(loaded);
                    setState("ready");
                }
            })
            .catch((error: unknown) => {
                if (request === latestRequest.current) {
                    setState(error instanceof NewsNotFoundError ? "missing" : "error");
                }
            });
    }, [language, newsId]);

    useEffect(() => {
        load();
        return () => {
            latestRequest.current++;
        };
    }, [load]);

    return (
        <article className="mx-auto w-full max-w-2xl px-5 py-12">
            <Link className="font-medium text-primary hover:underline" to="/news">{texts.news.back}</Link>
            {item ? (
                <div className="mt-6">
                    <NewsDate value={item.publishedAt}/>
                    <h1 className="mt-2 text-3xl font-semibold leading-tight tracking-tight text-balance wrap-anywhere">{item.title}</h1>
                    <p className="mt-6 whitespace-pre-line text-lg leading-relaxed wrap-anywhere">{item.body}</p>
                </div>
            ) : null}
            <div aria-live="polite" className="mt-6">
                {state === "loading" ? <p className="text-muted">{texts.news.loading}</p> : null}
                {state === "missing" ? <p>{texts.news.notFound}</p> : null}
                {state === "error" ? <p className="mb-3 text-danger">{texts.news.error}</p> : null}
            </div>
            {state === "error" ? (
                <button className="h-11 rounded-xl border border-line-strong bg-card px-5 font-medium hover:border-primary" onClick={load} type="button">{texts.news.retry}</button>
            ) : null}
        </article>
    );
}

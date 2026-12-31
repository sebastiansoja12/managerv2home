import {useEffect, useState} from "react";
import {Link} from "react-router-dom";
import {useLanguage} from "../i18n/LanguageProvider";
import {fetchNews, type NewsItem} from "./newsApi";
import NewsCard from "./NewsCard";

const LATEST_NEWS_COUNT = 3;

export default function LatestNews() {
    const {language, texts} = useLanguage();
    const [items, setItems] = useState<NewsItem[]>([]);

    useEffect(() => {
        let current = true;
        fetchNews(language, 0, LATEST_NEWS_COUNT)
            .then((page) => current && setItems(page.items))
            .catch(() => current && setItems([]));
        return () => {
            current = false;
        };
    }, [language]);

    if (!items.length) {
        return null;
    }
    return (
        <section aria-labelledby="latest-news" className="mx-auto w-full max-w-5xl px-5 pb-16">
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="text-2xl font-semibold tracking-tight" id="latest-news">{texts.news.title}</h2>
                <Link className="font-medium text-primary hover:underline" to="/news">{texts.news.all}</Link>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
                {items.map((item) => <NewsCard item={item} key={item.newsId.value}/>)}
            </div>
        </section>
    );
}

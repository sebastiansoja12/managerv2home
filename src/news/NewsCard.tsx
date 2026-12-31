import {Link} from "react-router-dom";
import {useLanguage} from "../i18n/LanguageProvider";
import type {NewsItem} from "./newsApi";
import NewsDate from "./NewsDate";

export default function NewsCard({item, level: Heading = "h3"}: {item: NewsItem; level?: "h2" | "h3"}) {
    const {language} = useLanguage();
    return (
        <article className="relative flex flex-col gap-2 rounded-2xl border border-line bg-card p-5 transition-colors hover:border-line-strong">
            <NewsDate value={item.publishedAt}/>
            <Heading className="text-lg font-semibold leading-snug text-balance wrap-anywhere">
                <Link className="after:absolute after:inset-0 after:rounded-2xl" lang={language} to={`/news/${item.newsId.value}`}>{item.title}</Link>
            </Heading>
            <p className="line-clamp-3 text-sm leading-relaxed text-muted wrap-anywhere">{item.body}</p>
        </article>
    );
}

import type {ReactNode} from "react";
import {usePageTitle} from "./usePageTitle";

type FunctionPageProps = {
    title: string;
    subtitle: string;
    children: ReactNode;
};

export default function FunctionPage({title, subtitle, children}: FunctionPageProps) {
    usePageTitle(title);
    return (
        <section className="mx-auto w-full max-w-2xl px-5 py-10 sm:py-14">
            <h1 className="text-3xl font-semibold tracking-tight text-balance">{title}</h1>
            <p className="mt-2 text-muted text-pretty">{subtitle}</p>
            <div className="mt-7 grid gap-5 rounded-2xl border border-line bg-card p-5 sm:p-7">{children}</div>
        </section>
    );
}

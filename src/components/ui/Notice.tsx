import type {ReactNode} from "react";

type NoticeProps = {
    children: ReactNode;
    kind?: "info" | "warning" | "error";
};

const KIND_CLASS = {
    info: "border-primary/35 bg-primary/8",
    warning: "border-warning/45 bg-warning/10",
    error: "border-danger/45 bg-danger/8",
};

export default function Notice({children, kind = "info"}: NoticeProps) {
    return (
        <div className={`rounded-xl border px-4 py-3 text-sm leading-relaxed ${KIND_CLASS[kind]}`} role={kind === "error" ? "alert" : "status"}>
            {children}
        </div>
    );
}

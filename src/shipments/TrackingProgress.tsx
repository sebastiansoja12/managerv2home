import {useLanguage} from "../i18n/LanguageProvider";
import {type TrackingStage, trackingStages} from "./trackingStage";

export default function TrackingProgress({stage}: {stage: TrackingStage}) {
    const {texts} = useLanguage();
    const currentIndex = trackingStages.indexOf(stage);

    return (
        <ol className="grid gap-0 sm:grid-cols-5">
            {trackingStages.map((name, index) => {
                const reached = index <= currentIndex;
                const current = index === currentIndex;
                return (
                    <li
                        aria-current={current ? "step" : undefined}
                        className={`relative flex min-h-11 items-start gap-3 text-sm sm:min-h-0 sm:flex-col sm:items-center sm:gap-2 sm:text-center ${current ? "font-semibold" : reached ? "" : "text-muted"}`}
                        key={name}
                    >
                        {index > 0 ? (
                            <span aria-hidden="true" className={`absolute bottom-full left-2 h-6 w-1 sm:top-2 sm:right-1/2 sm:bottom-auto sm:left-auto sm:h-1 sm:w-full ${reached ? "bg-primary" : "bg-line"}`}/>
                        ) : null}
                        <span aria-hidden="true" className={`relative z-10 size-5 shrink-0 rounded-full border-4 ${current ? "border-primary bg-card" : reached ? "border-primary bg-primary" : "border-line bg-card"}`}/>
                        {texts.tracking.stages[name]}
                    </li>
                );
            })}
        </ol>
    );
}

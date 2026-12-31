import {type ComponentProps, useId} from "react";

type TextFieldProps = Omit<ComponentProps<"input">, "onChange"> & {
    label: string;
    hint?: string;
    invalid?: boolean;
    onValueChange: (value: string) => void;
};

export default function TextField({label, hint, invalid = false, onValueChange, className = "", ...input}: TextFieldProps) {
    const id = useId();
    const hintId = `${id}-hint`;
    return (
        <div className={`grid content-start gap-1.5 ${className}`}>
            <label className="text-sm font-medium" htmlFor={id}>{label}</label>
            <input
                {...input}
                aria-describedby={hint ? hintId : undefined}
                aria-invalid={invalid || undefined}
                className="field"
                id={id}
                onChange={(event) => onValueChange(event.target.value)}
            />
            {hint ? <p className="text-sm text-muted" id={hintId}>{hint}</p> : null}
        </div>
    );
}

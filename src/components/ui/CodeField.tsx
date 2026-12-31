import TextField from "./TextField";

export const CODE_LENGTH = 6;

type CodeFieldProps = {
    label: string;
    hint?: string;
    value: string;
    onValueChange: (value: string) => void;
};

export default function CodeField({label, hint, value, onValueChange}: CodeFieldProps) {
    return (
        <TextField
            autoComplete="one-time-code"
            autoFocus
            hint={hint}
            inputMode="numeric"
            label={label}
            maxLength={CODE_LENGTH}
            onValueChange={(next) => onValueChange(next.replace(/\D/g, ""))}
            value={value}
        />
    );
}

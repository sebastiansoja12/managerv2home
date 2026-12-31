import TextField from "../components/ui/TextField";
import {useLanguage} from "../i18n/LanguageProvider";
import type {PartyField} from "./partyValidation";
import type {Party} from "./shipmentApi";

type PartyFieldsProps = {
    legend: string;
    party: Party;
    invalidFields: PartyField[];
    onChange: (party: Party) => void;
};

type FieldSettings = {
    name: PartyField;
    maxLength: number;
    type?: "email" | "tel";
    wide?: boolean;
};

const FIELDS: FieldSettings[] = [
    {name: "firstName", maxLength: 100},
    {name: "lastName", maxLength: 100},
    {name: "email", maxLength: 255, type: "email"},
    {name: "telephoneNumber", maxLength: 30, type: "tel"},
    {name: "street", maxLength: 255, wide: true},
    {name: "postalCode", maxLength: 20},
    {name: "city", maxLength: 100},
];

export default function PartyFields({legend, party, invalidFields, onChange}: PartyFieldsProps) {
    const {texts} = useLanguage();
    return (
        <fieldset className="border-t border-line pt-5">
            <legend className="float-left mb-4 w-full text-lg font-semibold">{legend}</legend>
            <div className="clear-both grid gap-4 sm:grid-cols-2">
                {FIELDS.map(({name, wide, ...input}) => (
                    <TextField
                        {...input}
                        autoComplete="off"
                        className={wide ? "sm:col-span-2" : ""}
                        invalid={invalidFields.includes(name)}
                        key={name}
                        label={texts.changeData.fields[name]}
                        onValueChange={(value) => onChange({...party, [name]: value})}
                        required
                        value={party[name] ?? ""}
                    />
                ))}
            </div>
        </fieldset>
    );
}

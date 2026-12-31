const BAR_COUNT = 56;

const barWidth = (value: string, index: number) => {
    const code = value ? value.charCodeAt(index % value.length) : 0;
    return 1 + ((code * 7 + index * 13 + index * index) % 4);
};

export default function LabelBarcode({value}: {value: string}) {
    return (
        <div aria-hidden="true" className="flex h-9 items-stretch justify-between overflow-hidden">
            {Array.from({length: BAR_COUNT}, (_, index) => (
                <span className="bg-foreground transition-[width] duration-200 motion-reduce:transition-none" key={index} style={{width: barWidth(value.trim(), index)}}/>
            ))}
        </div>
    );
}

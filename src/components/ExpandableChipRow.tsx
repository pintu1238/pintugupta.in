type ExpandableChipRowProps = {
  items: string[];
  previewCount: number;
  expanded: boolean;
  onToggle: () => void;
  moreAriaLabel: string;
  lessAriaLabel: string;
};

export default function ExpandableChipRow({
  items,
  previewCount,
  expanded,
  onToggle,
  moreAriaLabel,
  lessAriaLabel,
}: ExpandableChipRowProps) {
  const overflow = items.length - previewCount;
  const visible = expanded || overflow <= 0 ? items : items.slice(0, previewCount);

  return (
    <div className="chipRow">
      {visible.map((item, index) => (
        <span className="chip" key={`${item}-${index}`}>{item}</span>
      ))}
      {overflow > 0 && (
        <button
          type="button"
          className="chip chipButton"
          aria-expanded={expanded}
          aria-label={expanded ? lessAriaLabel : moreAriaLabel}
          onClick={onToggle}
        >
          {expanded ? 'Show less' : `+${overflow}`}
        </button>
      )}
    </div>
  );
}
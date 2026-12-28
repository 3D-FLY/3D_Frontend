import EmptyLine from "./EmptyLine.js";

interface ListEmptyProps {
  /** Plural name of the items, e.g. "orders". */
  items: string;
  search: string;
  /** The filter that is on, e.g. "status". Omit when there is none. */
  filter?: string | undefined;
  /** Clears both the filter and the search. */
  onClear: () => void;
}

/** Shown instead of a list with no items. It offers Clear Filter when a filter or a search is the reason. */
export default function ListEmpty({ items, search, filter, onClear }: ListEmptyProps) {
  const searching = search.trim() !== "";
  const text = searching ? `No ${items} match your search.` : filter ? `No ${items} with this ${filter}.` : `No ${items} yet.`;
  return (
    <div className="flex flex-col items-center py-10 max-md:py-6">
      <EmptyLine className="py-0!">{text}</EmptyLine>
      {(searching || filter) && (
        <button type="button" onClick={onClear} className="min-h-11 px-4 text-[14px] font-semibold text-green-500 hover:underline">
          Clear Filter
        </button>
      )}
    </div>
  );
}

export default function TablePagination({ page, pageCount, pageSize, total, label, onPageChange, onPageSizeChange }) {
    const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
    const end = Math.min(page * pageSize, total);

    return (
        <div className="p-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
            <span className="text-xs text-slate-500">
                Showing {start}–{end} of {total} {label}
            </span>
            <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-xs text-slate-500">
                    Rows per page
                    <select
                        aria-label={`Rows per page for ${label}`}
                        value={pageSize}
                        onChange={e => onPageSizeChange(Number(e.target.value))}
                        className="h-9 px-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-700"
                    >
                        {[10, 25, 50].map(size => <option key={size} value={size}>{size}</option>)}
                    </select>
                </label>
                <button
                    type="button"
                    onClick={() => onPageChange(page - 1)}
                    disabled={page <= 1}
                    className="h-9 px-3 rounded-lg border border-slate-200 text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    Previous
                </button>
                <span className="text-xs text-slate-500">Page {page} of {pageCount}</span>
                <button
                    type="button"
                    onClick={() => onPageChange(page + 1)}
                    disabled={page >= pageCount}
                    className="h-9 px-3 rounded-lg border border-slate-200 text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    Next
                </button>
            </div>
        </div>
    );
}

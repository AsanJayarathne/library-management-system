//each copy status gets its own colour
const colors = {
    AVAILABLE: 'bg-green-100 text-green-800',
    RETURNED: 'bg-green-100 text-green-800',
    BORROWED: 'bg-amber-100 text-amber-800',
    DAMAGED: 'bg-orange-100 text-orange-800',
    LOST: 'bg-red-100 text-red-800',
    OVERDUE: 'bg-red-100 text-red-800',
}

//small rounded label that shows the status of a book copy
export default function StatusBadge({ status }) {
    return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${colors[status] || 'bg-slate-100 text-slate-800'}`}>
        {status}
    </span>
    )
}
import { useCallback, useEffect, useState } from 'react'
import { addCopies, deleteCopy, getBookOptions, getCopies, getCopy, updateCopy } from '../../api/bookCopyApi'
import { errorMessage } from '../../api/axiosClient'
import StatusBadge from '../../components/StatusBadge'

//empty values for the "add copies" form
const emptyForm = { bookId: '', accessionNumber: '', quantity: 1 }
//shared style for all input boxes
const input = 'w-full rounded-xl border border-[#E8DFF1] bg-white px-3 py-2'

export default function BookCopyManagement() {
  //data the page remembers
    const [books, setBooks] = useState([])
    const [copies, setCopies] = useState([])
    const [filters, setFilters] = useState({ bookId: '', status: '', search: '' })
    const [form, setForm] = useState(emptyForm)
    const [editing, setEditing] = useState(null)   //copy being edited
    const [viewing, setViewing] = useState(null)   //copy being viewed
    const [message, setMessage] = useState('')

  //get copies from the backend, using the filters
    const load = useCallback(() => {
    //empty filters are not sent to the backend
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''))
    getCopies(params)
        .then((res) => setCopies(res.data))
        .catch((err) => setMessage(errorMessage(err)))
    }, [filters])

  //load when the page opens or a filter changes
    useEffect(() => { load() }, [load])

  //load the book list for the dropdowns (only once)
    useEffect(() => {
    getBookOptions()
        .then((res) => setBooks(res.data))
        .catch((err) => setMessage(errorMessage(err)))
    }, [])

  //run an action, show the result, then refresh the table
    const run = async (action, success) => {
    try {
        await action()
        setMessage(success)
        setViewing(null)
        load()
        return true
    } catch (err) {
        setMessage(errorMessage(err))
        return false
    }
    }

  //add new copies
    const handleAdd = async (e) => {
    e.preventDefault()
    const data = { ...form, bookId: Number(form.bookId), quantity: Number(form.quantity) }
    if (await run(() => addCopies(data), 'Copies added')) setForm(emptyForm)
    }

  //save changes to a copy
    const handleUpdate = async (e) => {
    e.preventDefault()
    const data = { accessionNumber: editing.accessionNumber, status: editing.status }
    if (await run(() => updateCopy(editing.id, data), 'Copy updated')) setEditing(null)
    }

  //show details of one copy
    const handleView = async (id) => {
    try {
        const res = await getCopy(id)
        setViewing(res.data)
    } catch (err) {
        setMessage(errorMessage(err))
    }
    }

  //ask first, then delete
    const handleDelete = (copy) => {
    if (window.confirm(`Delete copy ${copy.accessionNumber}?`)) {
        run(() => deleteCopy(copy.id), 'Copy deleted')
    }
    }

  //book dropdown, used in the add form and in the filter
    const bookSelect = (value, onChange, placeholder, required = false) => (
    <select className={input} value={value} onChange={onChange} required={required}>
        <option value="">{placeholder}</option>
        {books.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}
    </select>
    )

    return (
    <div className="space-y-6">
        {message && <p className="rounded-xl bg-[#EDE5FA] p-3 text-sm text-[#250059]">{message}</p>}

      {/* Add copies form */}
        <form onSubmit={handleAdd} className="grid gap-3 rounded-2xl border border-[#E8DFF1] bg-white p-6 md:grid-cols-4">
        {bookSelect(form.bookId, (e) => setForm({ ...form, bookId: e.target.value }), 'Select a book', true)}
        <input className={input} placeholder="Accession no. (empty = auto)" maxLength={50}
            value={form.accessionNumber} onChange={(e) => setForm({ ...form, accessionNumber: e.target.value })} />
        <input className={input} type="number" min="1" max="50" required aria-label="Quantity"
            value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
        <button className="rounded-xl bg-[#6D45B8] px-4 py-2 text-sm font-medium text-white">Add copies</button>
        </form>

      {/* Edit form, only shown after clicking Edit */}
        {editing && (
        <form onSubmit={handleUpdate} className="grid gap-3 rounded-2xl border border-[#6D45B8] bg-white p-6 md:grid-cols-4">
            <input className={input} required maxLength={50} value={editing.accessionNumber}
            onChange={(e) => setEditing({ ...editing, accessionNumber: e.target.value })} />
            <select className={input} value={editing.status} disabled={editing.status === 'BORROWED'}
            onChange={(e) => setEditing({ ...editing, status: e.target.value })}>
            {editing.status === 'BORROWED' && <option value="BORROWED">BORROWED</option>}
            <option value="AVAILABLE">AVAILABLE</option>
            <option value="DAMAGED">DAMAGED</option>
            <option value="LOST">LOST</option>
            </select>
            <button className="rounded-xl bg-[#6D45B8] px-4 py-2 text-sm font-medium text-white">Save</button>
            <button type="button" onClick={() => setEditing(null)} className="rounded-xl border border-[#E8DFF1] px-4 py-2 text-sm">Cancel</button>
        </form>
        )}

      {/* Details box, only shown after clicking View */}
        {viewing && (
        <div className="rounded-2xl border border-[#E8DFF1] bg-white p-6">
            <p><b>Accession no:</b> {viewing.accessionNumber}</p>
            <p><b>Book:</b> {viewing.bookTitle}</p>
            <p className="mb-2"><b>Status:</b> <StatusBadge status={viewing.status} /></p>
            <button onClick={() => setViewing(null)} className="text-[#6D45B8]">Close</button>
        </div>
        )}

      {/* Filters */}
        <div className="grid gap-3 md:grid-cols-3">
        {bookSelect(filters.bookId, (e) => setFilters({ ...filters, bookId: e.target.value }), 'All books')}
        <select className={input} value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
            <option value="">All statuses</option>
            <option value="AVAILABLE">AVAILABLE</option>
            <option value="BORROWED">BORROWED</option>
            <option value="DAMAGED">DAMAGED</option>
            <option value="LOST">LOST</option>
        </select>
        <input className={input} placeholder="Search accession no..."
            value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
        </div>

      {/* Copies table */}
        <div className="overflow-x-auto rounded-2xl border border-[#E8DFF1] bg-white">
        <table className="w-full text-left">
            <thead className="bg-[#F8F7FC] text-sm text-[#746E81]">
            <tr>
                <th className="p-3">Accession no.</th><th className="p-3">Book</th>
                <th className="p-3">Status</th><th className="p-3">Actions</th>
            </tr>
            </thead>
            <tbody>
            {copies.map((c) => (
                <tr key={c.id} className="border-t border-[#E8DFF1]">
                <td className="p-3 font-mono">{c.accessionNumber}</td>
                <td className="p-3">{c.bookTitle}</td>
                <td className="p-3"><StatusBadge status={c.status} /></td>
                <td className="space-x-3 whitespace-nowrap p-3">
                    <button onClick={() => handleView(c.id)} className="text-slate-700">View</button>
                    <button onClick={() => setEditing({ ...c })} className="text-[#6D45B8]">Edit</button>
                    <button onClick={() => handleDelete(c)} className="text-red-600">Delete</button>
                </td>
                </tr>
            ))}
            {copies.length === 0 && <tr><td className="p-3" colSpan={4}>No copies found</td></tr>}
            </tbody>
        </table>
        </div>
    </div>
    )
}
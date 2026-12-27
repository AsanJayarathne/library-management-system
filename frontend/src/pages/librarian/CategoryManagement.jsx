import { useCallback, useEffect, useState } from 'react'
import { createCategory, deleteCategory, getCategories, updateCategory } from '../../api/categoryApi'
import { errorMessage } from '../../api/axiosClient'

const emptyForm = { name: '', description: '' }
const input = 'w-full rounded-xl border border-[#E8DFF1] px-3 py-2'

export default function CategoryManagement() {
  //data the page remembers
const [categories, setCategories] = useState([])
const [search, setSearch] = useState('')
const [form, setForm] = useState(emptyForm)
const [editingId, setEditingId] = useState(null) // null = adding new
const [message, setMessage] = useState('')

  //get categories from the backend
const load = useCallback(() => {
    getCategories(search)
.then((res) => setCategories(res.data))
.catch((err) => setMessage(errorMessage(err)))
}, [search])

//load when the page opens or the search changes
useEffect(() => { load() }, [load])

//clear the form
const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
}

//add or update when the form is submitted
const handleSubmit = async (e) => {
    e.preventDefault()
    try {
    if (editingId) await updateCategory(editingId, form)
    else await createCategory(form)
    setMessage(editingId ? 'Category updated' : 'Category added')
    resetForm()
    load()
    } catch (err) {
    setMessage(errorMessage(err))
    }
}

  //put the chosen category into the form
const startEdit = (c) => {
    setEditingId(c.id)
    setForm({ name: c.name, description: c.description || '' })
}

  //delete after asking the user
const handleDelete = async (c) => {
    if (!window.confirm(`Delete "${c.name}"?`)) return
    try {
    await deleteCategory(c.id)
    setMessage('Category deleted')
    if (editingId === c.id) resetForm()
    load()
    } catch (err) {
    setMessage(errorMessage(err))
    }
}

return (
    <div className="space-y-6">
    {message && <p className="rounded-xl bg-[#EDE5FA] p-3 text-sm text-[#250059]">{message}</p>}

      {/* Add / edit form */}
    <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl border border-[#E8DFF1] bg-white p-6">
        <h2 className="font-semibold">{editingId ? 'Edit category' : 'Add category'}</h2>
        <input className={input} placeholder="Name" required maxLength={100}
        value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <textarea className={input} placeholder="Description" maxLength={1000}
        value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button className="rounded-xl bg-[#6D45B8] px-4 py-2 text-sm font-medium text-white">{editingId ? 'Update' : 'Add'}</button>
        {editingId && (
        <button type="button" onClick={resetForm} className="ml-2 rounded-xl border border-[#E8DFF1] px-4 py-2 text-sm">Cancel</button>
        )}
    </form>

      {/* Search box */}
    <input className={`${input} bg-white`} placeholder="Search categories..."
        value={search} onChange={(e) => setSearch(e.target.value)} />

      {/* Category table */}
        <div className="overflow-x-auto rounded-2xl border border-[#E8DFF1] bg-white">
        <table className="w-full text-left">
            <thead className="bg-[#F8F7FC] text-sm text-[#746E81]">
            <tr><th className="p-3">Name</th><th className="p-3">Description</th><th className="p-3">Actions</th></tr>
            </thead>
            <tbody>
            {categories.map((c) => (
                <tr key={c.id} className="border-t border-[#E8DFF1]">
                <td className="p-3 font-medium">{c.name}</td>
                <td className="p-3">{c.description}</td>
                <td className="space-x-3 whitespace-nowrap p-3">
                    <button onClick={() => startEdit(c)} className="text-[#6D45B8]">Edit</button>
                    <button onClick={() => handleDelete(c)} className="text-red-600">Delete</button>
                </td>
                </tr>
            ))}
            {categories.length === 0 && <tr><td className="p-3" colSpan={3}>No categories found</td></tr>}
            </tbody>
        </table>
        </div>
    </div>
)
}
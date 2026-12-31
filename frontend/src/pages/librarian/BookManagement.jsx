import { useCallback, useEffect, useState } from 'react'
import { createBook, deleteBook, getBooks, updateBook } from '../../api/bookApi'
import { getCategories } from '../../api/categoryApi'
import { errorMessage } from '../../api/axiosClient'

const emptyForm = {
  title: '',
  author: '',
  isbn: '',
  publisher: '',
  publishedYear: '',
  categoryId: '',
}

const input = 'w-full rounded-xl border border-[#E8DFF1] bg-white px-3 py-2 text-sm focus:border-[#6D45B8] focus:outline-none'

export default function BookManagement() {
  const [books, setBooks] = useState([])
  const [categories, setCategories] = useState([])
  const [filters, setFilters] = useState({ search: '', categoryId: '' })
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [loading, setLoading] = useState(true)

  const loadBooks = useCallback(() => {
    const params = {}
    if (filters.search.trim()) params.search = filters.search.trim()
    if (filters.categoryId) params.categoryId = filters.categoryId
    getBooks(params)
      .then((res) => setBooks(res.data))
      .catch((err) => setMessage({ type: 'error', text: errorMessage(err) }))
      .finally(() => setLoading(false))
  }, [filters])

  useEffect(() => {
    loadBooks()
  }, [loadBooks])

  useEffect(() => {
    getCategories('')
      .then((res) => setCategories(res.data))
      .catch(() => {})
  }, [])

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = {
      title: form.title.trim(),
      author: form.author.trim() || null,
      isbn: form.isbn.trim() || null,
      publisher: form.publisher.trim() || null,
      publishedYear: form.publishedYear ? Number(form.publishedYear) : null,
      categoryId: form.categoryId ? Number(form.categoryId) : null,
    }
    try {
      if (editingId) {
        await updateBook(editingId, payload)
        setMessage({ type: 'success', text: 'Book updated successfully.' })
      } else {
        await createBook(payload)
        setMessage({ type: 'success', text: 'Book added successfully.' })
      }
      resetForm()
      loadBooks()
    } catch (err) {
      setMessage({ type: 'error', text: errorMessage(err) })
    }
  }

  const startEdit = (book) => {
    setEditingId(book.id)
    setForm({
      title: book.title || '',
      author: book.author || '',
      isbn: book.isbn || '',
      publisher: book.publisher || '',
      publishedYear: book.publishedYear || '',
      categoryId: book.categoryId || '',
    })
  }

  const handleDelete = async (book) => {
    if (!window.confirm(`Delete "${book.title}"?`)) return
    try {
      await deleteBook(book.id)
      setMessage({ type: 'success', text: 'Book deleted successfully.' })
      if (editingId === book.id) resetForm()
      loadBooks()
    } catch (err) {
      setMessage({ type: 'error', text: errorMessage(err) })
    }
  }

  return (
    <div className="space-y-6">
      {message.text && (
        <div
          className={`rounded-xl border p-3 text-sm ${
            message.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-700'
              : 'border-[#E8DFF1] bg-[#EDE5FA] text-[#250059]'
          }`}
        >
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-[#E8DFF1] bg-white p-6">
        <h3 className="text-base font-semibold text-[#1F1B2D]">
          {editingId ? 'Edit Book' : 'Add New Book'}
        </h3>
        <div className="grid gap-3 md:grid-cols-3">
          <input
            className={input}
            placeholder="Book title *"
            required
            maxLength={255}
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <input
            className={input}
            placeholder="Author"
            maxLength={255}
            value={form.author}
            onChange={(e) => setForm({ ...form, author: e.target.value })}
          />
          <input
            className={input}
            placeholder="ISBN"
            maxLength={50}
            value={form.isbn}
            onChange={(e) => setForm({ ...form, isbn: e.target.value })}
          />
          <input
            className={input}
            placeholder="Publisher"
            maxLength={255}
            value={form.publisher}
            onChange={(e) => setForm({ ...form, publisher: e.target.value })}
          />
          <input
            className={input}
            type="number"
            min="1000"
            max="2100"
            placeholder="Published year"
            value={form.publishedYear}
            onChange={(e) => setForm({ ...form, publishedYear: e.target.value })}
          />
          <select
            className={input}
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
          >
            <option value="">No category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <button className="rounded-xl bg-[#6D45B8] px-4 py-2 text-sm font-medium text-white hover:bg-[#5B36A1]">
            {editingId ? 'Update Book' : 'Add Book'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-[#E8DFF1] px-4 py-2 text-sm text-[#4B4558] hover:bg-[#F8F7FC]"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="grid gap-3 md:grid-cols-2">
        <input
          className={input}
          placeholder="Search by title, author, or ISBN..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />
        <select
          className={input}
          value={filters.categoryId}
          onChange={(e) => setFilters({ ...filters, categoryId: e.target.value })}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#E8DFF1] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F8F7FC] text-xs uppercase text-[#746E81]">
            <tr>
              <th className="p-3">Title</th>
              <th className="p-3">Author</th>
              <th className="p-3">ISBN</th>
              <th className="p-3">Category</th>
              <th className="p-3">Copies</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8DFF1]">
            {loading ? (
              <tr>
                <td className="p-4 text-center text-[#746E81]" colSpan={6}>
                  Loading books...
                </td>
              </tr>
            ) : books.length === 0 ? (
              <tr>
                <td className="p-4 text-center text-[#746E81]" colSpan={6}>
                  No books found.
                </td>
              </tr>
            ) : (
              books.map((book) => (
                <tr key={book.id} className="hover:bg-[#F8F7FC]">
                  <td className="p-3 font-medium text-[#1F1B2D]">{book.title}</td>
                  <td className="p-3 text-[#4B4558]">{book.author || '-'}</td>
                  <td className="p-3 font-mono text-xs text-[#746E81]">{book.isbn || '-'}</td>
                  <td className="p-3 text-[#4B4558]">{book.categoryName || '-'}</td>
                  <td className="p-3 whitespace-nowrap">
                    <span className="rounded-full bg-[#EDE5FA] px-2.5 py-0.5 text-xs font-semibold text-[#6D45B8]">
                      {book.availableCopies} / {book.totalCopies} avail
                    </span>
                  </td>
                  <td className="space-x-3 whitespace-nowrap p-3 text-right">
                    <button onClick={() => startEdit(book)} className="text-[#6D45B8] hover:underline">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(book)} className="text-red-600 hover:underline">
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

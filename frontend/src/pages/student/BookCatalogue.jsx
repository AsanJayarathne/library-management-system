import { useCallback, useEffect, useState } from 'react'
import { getBooks } from '../../api/bookApi'
import { getCategories } from '../../api/categoryApi'
import { errorMessage } from '../../api/axiosClient'

const input = 'w-full rounded-xl border border-[#E8DFF1] bg-white px-3 py-2 text-sm focus:border-[#6D45B8] focus:outline-none'

export default function BookCatalogue() {
  const [books, setBooks] = useState([])
  const [categories, setCategories] = useState([])
  const [filters, setFilters] = useState({ search: '', categoryId: '' })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadBooks = useCallback(() => {
    const params = {}
    if (filters.search.trim()) params.search = filters.search.trim()
    if (filters.categoryId) params.categoryId = filters.categoryId
    getBooks(params)
      .then((res) => {
        setBooks(res.data)
        setError('')
      })
      .catch((err) => setError(errorMessage(err)))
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

  return (
    <div className="space-y-6">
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

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-[#746E81]">Loading catalogue...</p>
      ) : books.length === 0 ? (
        <div className="rounded-2xl border border-[#E8DFF1] bg-white p-8 text-center text-sm text-[#746E81]">
          No books matched your search.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => (
            <div key={book.id} className="flex flex-col justify-between rounded-2xl border border-[#E8DFF1] bg-white p-5">
              <div>
                <div className="mb-2 flex items-start justify-between gap-2">
                  <span className="rounded-full bg-[#EDE5FA] px-2.5 py-0.5 text-xs font-medium text-[#6D45B8]">
                    {book.categoryName || 'General'}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      book.availableCopies > 0
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {book.availableCopies > 0 ? `${book.availableCopies} available` : 'Unavailable'}
                  </span>
                </div>
                <h4 className="text-base font-semibold text-[#1F1B2D]">{book.title}</h4>
                <p className="mt-0.5 text-sm text-[#746E81]">{book.author || 'Unknown Author'}</p>
              </div>

              <div className="mt-4 border-t border-[#E8DFF1] pt-3 text-xs text-[#746E81] space-y-1">
                {book.publisher && <p>Publisher: {book.publisher}</p>}
                {book.publishedYear && <p>Year: {book.publishedYear}</p>}
                {book.isbn && <p className="font-mono">ISBN: {book.isbn}</p>}
                <p className="pt-1 font-medium text-[#4B4558]">
                  Total copies: {book.totalCopies}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

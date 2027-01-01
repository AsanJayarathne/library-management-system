import { useMemo, useState } from "react";

const INITIAL_BOOKS = [
      {
        id: 1,
        title: "Introduction to Algorithms",
        author: "Thomas H. Cormen",
        isbn: "978-0262046305",
        publisher: "MIT Press",
        year: 2022,
        category: "Computer Science",
        availableCopies: 4,
        totalCopies: 6,
      },
      {
        id: 2,
        title: "Designing Data-Intensive Applications",
        author: "Martin Kleppmann",
        isbn: "978-1449373320",
        publisher: "O'Reilly Media",
        year: 2017,
        category: "Computer Science",
        availableCopies: 1,
        totalCopies: 4,
      },
      {
        id: 3,
        title: "Linear Algebra Done Right",
        author: "Sheldon Axler",
        isbn: "978-3031410253",
        publisher: "Springer",
        year: 2024,
        category: "Mathematics",
        availableCopies: 0,
        totalCopies: 3,
      },
      {
        id: 4,
        title: "Molecular Biology of the Cell",
        author: "Bruce Alberts",
        isbn: "978-0393884821",
        publisher: "W. W. Norton",
        year: 2022,
        category: "Biological Sciences",
        availableCopies: 5,
        totalCopies: 5,
      },
    ];

    const CATEGORIES = [
      "Computer Science",
      "Mathematics",
      "Biological Sciences",
      "Physics",
      "Literature",
    ];

    function Icon({ name, className = "w-5 h-5" }) {
      const props = {
        className,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "1.8",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": "true",
      };
      switch (name) {
        case "local_library":
          return (
            <svg {...props}>
              <path d="M12 7v14" />
              <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />
            </svg>
          );
        case "dashboard":
          return (
            <svg {...props}>
              <rect x="3" y="3" width="7" height="9" rx="1" />
              <rect x="14" y="3" width="7" height="5" rx="1" />
              <rect x="14" y="12" width="7" height="9" rx="1" />
              <rect x="3" y="16" width="7" height="5" rx="1" />
            </svg>
          );
        case "menu_book":
          return (
            <svg {...props}>
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
              <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
            </svg>
          );
        case "category":
          return (
            <svg {...props}>
              <path d="M12 3l4 7H8l4-7z" />
              <circle cx="17.5" cy="17.5" r="3.5" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
            </svg>
          );
        case "inventory_2":
          return (
            <svg {...props}>
              <rect x="3" y="4" width="18" height="4" rx="1" />
              <path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8" />
              <path d="M10 12h4" />
            </svg>
          );
        case "group":
          return (
            <svg {...props}>
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          );
        case "swap_horiz":
          return (
            <svg {...props}>
              <path d="M16 3l4 4-4 4" />
              <path d="M20 7H4" />
              <path d="M8 21l-4-4 4-4" />
              <path d="M4 17h16" />
            </svg>
          );
        case "search":
          return (
            <svg {...props}>
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.3-4.3" />
            </svg>
          );
        case "add":
          return (
            <svg {...props}>
              <path d="M12 5v14" />
              <path d="M5 12h14" />
            </svg>
          );
        case "edit":
          return (
            <svg {...props}>
              <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
              <path d="m15 5 4 4" />
            </svg>
          );
        case "delete":
          return (
            <svg {...props}>
              <path d="M3 6h18" />
              <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
              <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
              <line x1="10" y1="11" x2="10" y2="17" />
              <line x1="14" y1="11" x2="14" y2="17" />
            </svg>
          );
        case "close":
          return (
            <svg {...props}>
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          );
        default:
          return null;
      }
    }

    function AvailabilityBadge({ available, total }) {
      let variant = "success";
      let classes = "bg-status-success-bg text-status-success-text";

      if (available === 0) {
        variant = "error";
        classes = "bg-status-danger-bg text-status-danger-text";
      } else if (available === 1) {
        variant = "warning";
        classes = "bg-status-warning-bg text-status-warning-text";
      }

      return (
        <span
          data-component-id={`badge-${variant}`}
          data-component-type="badge"
          data-component-variant={variant}
          role="status"
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full tabular-nums whitespace-nowrap ${classes}`}
        >
          <span data-design-text-token="label-md" className="font-label text-label-md">
            {available} of {total}
          </span>
        </span>
      );
    }

    function BookFormModal({ initialBook, onClose, onSave }) {
      const [form, setForm] = useState(() =>
        initialBook || {
          title: "",
          author: "",
          isbn: "",
          publisher: "",
          year: new Date().getFullYear(),
          category: "Computer Science",
          availableCopies: 1,
          totalCopies: 1,
        }
      );

      const handleSubmit = (e) => {
        e.preventDefault();
        if (!form.title.trim() || !form.author.trim() || !form.isbn.trim()) return;
        const total = Math.max(1, Number(form.totalCopies) || 1);
        const available = Math.min(total, Math.max(0, Number(form.availableCopies) || 0));
        onSave({
          ...form,
          year: Number(form.year) || new Date().getFullYear(),
          availableCopies: available,
          totalCopies: total,
        });
      };

      return (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="book-modal-title"
        >
          <div className="w-full max-w-lg bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between">
              <h2 id="book-modal-title" data-design-text-token="headline-md" className="font-headline text-headline-md text-light-on-surface">
                {initialBook ? "Edit Book" : "Add New Book"}
              </h2>
              <button
                data-component-id="button-icon"
                data-component-type="button"
                data-component-variant="icon"
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="inline-flex items-center justify-center p-1.5 rounded text-light-on-surface-variant hover:bg-light-surface-container cursor-pointer"
              >
                <Icon name="close" className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
              <label data-component-id="input-field-text" data-component-type="input-field" data-component-variant="text" className="flex flex-col gap-1.5">
                <span data-design-text-token="label-md" className="font-label text-label-md text-light-on-surface">Title</span>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Introduction to Algorithms"
                  className="w-full px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span data-design-text-token="label-md" className="font-label text-label-md text-light-on-surface">Author</span>
                  <input
                    type="text"
                    required
                    value={form.author}
                    onChange={(e) => setForm({ ...form, author: e.target.value })}
                    placeholder="e.g. Thomas H. Cormen"
                    className="w-full px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span data-design-text-token="label-md" className="font-label text-label-md text-light-on-surface">ISBN</span>
                  <input
                    type="text"
                    required
                    value={form.isbn}
                    onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                    placeholder="978-0262046305"
                    className="w-full px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-mono text-mono-md placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span data-design-text-token="label-md" className="font-label text-label-md text-light-on-surface">Publisher</span>
                  <input
                    type="text"
                    required
                    value={form.publisher}
                    onChange={(e) => setForm({ ...form, publisher: e.target.value })}
                    placeholder="e.g. MIT Press"
                    className="w-full px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span data-design-text-token="label-md" className="font-label text-label-md text-light-on-surface">Year</span>
                  <input
                    type="number"
                    min="1800"
                    max="2100"
                    required
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    className="w-full px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none tabular-nums"
                  />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <label className="flex flex-col gap-1.5 col-span-1">
                  <span data-design-text-token="label-md" className="font-label text-label-md text-light-on-surface">Category</span>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span data-design-text-token="label-md" className="font-label text-label-md text-light-on-surface">Available</span>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.availableCopies}
                    onChange={(e) => setForm({ ...form, availableCopies: e.target.value })}
                    className="w-full px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none tabular-nums"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span data-design-text-token="label-md" className="font-label text-label-md text-light-on-surface">Total Copies</span>
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.totalCopies}
                    onChange={(e) => setForm({ ...form, totalCopies: e.target.value })}
                    className="w-full px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none tabular-nums"
                  />
                </label>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change cursor-pointer"
                >
                  <span data-design-text-token="label-lg" className="font-label text-label-lg">Cancel</span>
                </button>
                <button
                  data-component-id="button-primary"
                  data-component-type="button"
                  data-component-variant="primary"
                  type="submit"
                  className="px-4 py-2 rounded bg-light-primary text-light-on-primary hover:opacity-90 transition-opacity duration-state-change cursor-pointer"
                >
                  <span data-design-text-token="label-lg" className="font-label text-label-lg">
                    {initialBook ? "Save Changes" : "Add Book"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      );
    }

    function DeleteConfirmModal({ book, onCancel, onConfirm }) {
      if (!book) return null;

      return (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
        >
          <div className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-lg p-6 flex flex-col gap-4">
            <h2 id="delete-modal-title" data-design-text-token="headline-md" className="font-headline text-headline-md text-light-on-surface">
              Remove Book
            </h2>
            <p data-design-text-token="body-md" className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Are you sure you want to remove <strong className="text-light-on-surface">{book.title}</strong> from the catalog?
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container cursor-pointer"
              >
                <span data-design-text-token="label-lg" className="font-label text-label-lg">Cancel</span>
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className="px-4 py-2 rounded bg-light-error text-light-on-error hover:opacity-90 cursor-pointer"
              >
                <span data-design-text-token="label-lg" className="font-label text-label-lg">Delete Book</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    function BookManagement() {
      const [books, setBooks] = useState(INITIAL_BOOKS);
      const [searchQuery, setSearchQuery] = useState("");
      const [selectedCategory, setSelectedCategory] = useState("all");
      const [modalOpen, setModalOpen] = useState(false);
      const [editingBook, setEditingBook] = useState(null);
      const [deletingBook, setDeletingBook] = useState(null);
      const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

      const categoriesInCatalog = useMemo(() => {
        const unique = Array.from(new Set(books.map((b) => b.category)));
        return unique;
      }, [books]);

      const filteredBooks = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return books.filter((book) => {
          const matchesCategory = selectedCategory === "all" || book.category === selectedCategory;
          const matchesQuery =
            !q ||
            book.title.toLowerCase().includes(q) ||
            book.author.toLowerCase().includes(q) ||
            book.isbn.toLowerCase().includes(q);
          return matchesCategory && matchesQuery;
        });
      }, [books, searchQuery, selectedCategory]);

      const handleOpenAdd = () => {
        setEditingBook(null);
        setModalOpen(true);
      };

      const handleOpenEdit = (book) => {
        setEditingBook(book);
        setModalOpen(true);
      };

      const handleSaveBook = (bookData) => {
        if (editingBook) {
          setBooks((prev) =>
            prev.map((b) => (b.id === editingBook.id ? { ...bookData, id: editingBook.id } : b))
          );
        } else {
          const nextId = books.length > 0 ? Math.max(...books.map((b) => b.id)) + 1 : 1;
          setBooks((prev) => [...prev, { ...bookData, id: nextId }]);
        }
        setModalOpen(false);
        setEditingBook(null);
      };

      const handleConfirmDelete = () => {
        if (!deletingBook) return;
        setBooks((prev) => prev.filter((b) => b.id !== deletingBook.id));
        setDeletingBook(null);
      };

      const SidebarContent = () => (
        <>
          <div>
            <div className="p-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-light-primary flex items-center justify-center text-light-on-primary font-bold">
                  UL
                </div>
                <div>
                  <h1 className="text-base font-bold text-light-on-surface leading-tight">ULMS</h1>
                  <p className="text-xs text-light-on-surface-variant">Librarian Portal</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="lg:hidden text-light-on-surface-variant hover:text-light-on-surface text-lg font-bold cursor-pointer"
                aria-label="Close navigation menu"
              >
                <Icon name="close" className="w-5 h-5" />
              </button>
            </div>

            <nav className="px-3 mt-2 space-y-1 text-sm font-medium" aria-label="Librarian navigation">
              <a href="/librarian/dashboard" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-light-on-surface-variant hover:bg-light-surface-container">
                <Icon name="dashboard" className="w-5 h-5" />
                <span>Dashboard</span>
              </a>
              <a href="/librarian/books" className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-light-primary text-light-on-primary shadow-sm">
                <Icon name="menu_book" className="w-5 h-5" />
                <span>Book Management</span>
              </a>
              <a href="/librarian/categories" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-light-on-surface-variant hover:bg-light-surface-container">
                <Icon name="category" className="w-5 h-5" />
                <span>Categories</span>
              </a>
              <a href="/librarian/book-copies" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-light-on-surface-variant hover:bg-light-surface-container">
                <Icon name="inventory_2" className="w-5 h-5" />
                <span>Book Copies</span>
              </a>
              <a href="/librarian/students" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-light-on-surface-variant hover:bg-light-surface-container">
                <Icon name="group" className="w-5 h-5" />
                <span>Students</span>
              </a>
              <a href="/librarian/borrowings" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-light-on-surface-variant hover:bg-light-surface-container">
                <Icon name="swap_horiz" className="w-5 h-5" />
                <span>Borrowing &amp; Returns</span>
              </a>
            </nav>
          </div>

          <div className="p-4 border-t border-light-outline-variant space-y-1 text-sm font-medium text-light-on-surface-variant">
            <a href="/change-password" className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-light-surface-container">
              <span>Change Password</span>
            </a>
            <button type="button" className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-light-surface-container text-left cursor-pointer">
              <span>Sign Out</span>
            </button>
          </div>
        </>
      );

      return (
        <div className="min-h-screen w-full flex bg-light-surface">
          <aside className="hidden lg:flex w-64 shrink-0 bg-light-surface-container-lowest border-r border-light-outline-variant flex-col justify-between">
            <SidebarContent />
          </aside>

          {mobileMenuOpen && (
            <div className="fixed inset-0 z-50 lg:hidden flex">
              <button
                type="button"
                aria-label="Close navigation menu"
                className="fixed inset-0 bg-light-on-surface/40 cursor-pointer"
                onClick={() => setMobileMenuOpen(false)}
              />
              <aside className="relative w-64 bg-light-surface-container-lowest h-full flex flex-col justify-between z-10 shadow-lg">
                <SidebarContent />
              </aside>
            </div>
          )}

          <div className="flex-1 min-w-0 flex flex-col">
            <header className="h-16 bg-light-surface-container-lowest border-b border-light-outline-variant px-4 sm:px-8 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="lg:hidden p-2 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container cursor-pointer"
                  aria-label="Open navigation menu"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
                <h2 className="text-lg sm:text-xl font-semibold text-light-on-surface">Book Management</h2>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-avatar-bg text-avatar-text font-semibold text-sm flex items-center justify-center">
                  LB
                </div>
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-semibold text-light-on-surface leading-none">Librarian</p>
                  <p className="text-xs text-light-on-surface-variant mt-1">Head Librarian</p>
                </div>
              </div>
            </header>

            <main className="p-4 sm:p-8 flex flex-col gap-6 w-full">
              {/* Search, Category Filter & Add Book Toolbar */}
              <section
                aria-label="Catalog filters and actions"
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0">
                  {/* COMPONENT: input-field-icon */}
                  <label
                    data-component-id="input-field-icon"
                    data-component-type="input-field"
                    data-component-variant="with-icon"
                    className="relative flex items-center w-full max-w-sm"
                  >
                    <span className="sr-only font-label text-label-md" data-design-text-token="label-md">
                      Search by title, author, or ISBN
                    </span>
                    <span
                      aria-hidden="true"
                      className="absolute left-3.5 text-light-outline pointer-events-none flex items-center"
                    >
                      <Icon name="search" className="w-4 h-4" />
                    </span>
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by title, author, or ISBN..."
                      className="w-full pl-10 pr-4 py-2.5 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
                    />
                  </label>

                  {/* COMPONENT: select-native */}
                  <label
                    data-component-id="select-native"
                    data-component-type="select"
                    data-component-variant="native"
                    className="inline-flex items-center"
                  >
                    <span className="sr-only font-label text-label-md" data-design-text-token="label-md">
                      Filter by category
                    </span>
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="px-3.5 py-2.5 pr-9 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none cursor-pointer"
                    >
                      <option value="all">All Categories</option>
                      {categoriesInCatalog.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {/* COMPONENT: button-with-icon */}
                <button
                  data-component-id="button-with-icon"
                  data-component-type="button"
                  data-component-variant="with-icon"
                  type="button"
                  onClick={handleOpenAdd}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-opacity duration-state-change ease-state-change cursor-pointer whitespace-nowrap"
                >
                  <Icon name="add" className="w-4 h-4" />
                  <span data-design-text-token="label-lg" className="font-label text-label-lg">
                    Add Book
                  </span>
                </button>
              </section>

              {/* Catalog Data Table */}
              <section aria-label="Books catalog">
                {/* COMPONENT: table-standard */}
                <div
                  data-component-id="table-standard"
                  data-component-type="table"
                  data-component-variant="standard"
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-x-auto"
                >
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-light-surface-container border-b border-light-outline-variant">
                      <tr>
                        <th scope="col" className="px-5 py-3.5 text-light-on-surface-variant">
                          <span data-design-text-token="label-md" className="font-label text-label-md">Title</span>
                        </th>
                        <th scope="col" className="px-5 py-3.5 text-light-on-surface-variant">
                          <span data-design-text-token="label-md" className="font-label text-label-md">Author</span>
                        </th>
                        <th scope="col" className="px-5 py-3.5 text-light-on-surface-variant">
                          <span data-design-text-token="label-md" className="font-label text-label-md">ISBN</span>
                        </th>
                        <th scope="col" className="px-5 py-3.5 text-light-on-surface-variant">
                          <span data-design-text-token="label-md" className="font-label text-label-md">Publisher</span>
                        </th>
                        <th scope="col" className="px-5 py-3.5 text-light-on-surface-variant">
                          <span data-design-text-token="label-md" className="font-label text-label-md">Year</span>
                        </th>
                        <th scope="col" className="px-5 py-3.5 text-light-on-surface-variant">
                          <span data-design-text-token="label-md" className="font-label text-label-md">Category</span>
                        </th>
                        <th scope="col" className="px-5 py-3.5 text-light-on-surface-variant">
                          <span data-design-text-token="label-md" className="font-label text-label-md">Available Copies</span>
                        </th>
                        <th scope="col" className="px-5 py-3.5 text-right text-light-on-surface-variant">
                          <span data-design-text-token="label-md" className="font-label text-label-md">Actions</span>
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-light-outline-variant">
                      {filteredBooks.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="px-5 py-10 text-center text-light-on-surface-variant">
                            <span data-design-text-token="body-md" className="font-body text-body-md">
                              No books match your current search or category filter.
                            </span>
                          </td>
                        </tr>
                      ) : (
                        filteredBooks.map((book) => (
                          <tr
                            key={book.id}
                            className="hover:bg-light-surface-container-low transition-colors duration-state-change"
                          >
                            <td className="px-5 py-4 text-light-on-surface">
                              <span data-design-text-token="body-md" className="font-body text-body-md">
                                {book.title}
                              </span>
                            </td>
                            <td className="px-5 py-4 text-light-on-surface-variant">
                              <span data-design-text-token="body-md" className="font-body text-body-md">
                                {book.author}
                              </span>
                            </td>
                            <td className="px-5 py-4 text-light-on-surface tabular-nums whitespace-nowrap">
                              <span data-design-text-token="mono-md" className="font-mono text-mono-md">
                                {book.isbn}
                              </span>
                            </td>
                            <td className="px-5 py-4 text-light-on-surface-variant">
                              <span data-design-text-token="body-md" className="font-body text-body-md">
                                {book.publisher}
                              </span>
                            </td>
                            <td className="px-5 py-4 text-light-on-surface-variant tabular-nums">
                              <span data-design-text-token="body-md" className="font-body text-body-md">
                                {book.year}
                              </span>
                            </td>
                            <td className="px-5 py-4 text-light-on-surface-variant">
                              <span data-design-text-token="body-md" className="font-body text-body-md">
                                {book.category}
                              </span>
                            </td>
                            <td className="px-5 py-4">
                              <AvailabilityBadge
                                available={book.availableCopies}
                                total={book.totalCopies}
                              />
                            </td>
                            <td className="px-5 py-4 text-right">
                              <div className="inline-flex items-center justify-end gap-1">
                                <button
                                  data-component-id="button-icon"
                                  data-component-type="button"
                                  data-component-variant="icon"
                                  type="button"
                                  onClick={() => handleOpenEdit(book)}
                                  aria-label={`Edit ${book.title}`}
                                  className="inline-flex items-center justify-center p-1.5 rounded text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface transition-colors duration-state-change cursor-pointer"
                                >
                                  <Icon name="edit" className="w-4 h-4" />
                                </button>
                                <button
                                  data-component-id="button-icon"
                                  data-component-type="button"
                                  data-component-variant="icon"
                                  type="button"
                                  onClick={() => setDeletingBook(book)}
                                  aria-label={`Delete ${book.title}`}
                                  className="inline-flex items-center justify-center p-1.5 rounded text-light-error hover:bg-status-danger-bg transition-colors duration-state-change cursor-pointer"
                                >
                                  <Icon name="delete" className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </main>

          {modalOpen && (
            <BookFormModal
              initialBook={editingBook}
              onClose={() => {
                setModalOpen(false);
                setEditingBook(null);
              }}
              onSave={handleSaveBook}
            />
          )}

          <DeleteConfirmModal
            book={deletingBook}
            onCancel={() => setDeletingBook(null)}
            onConfirm={handleConfirmDelete}
          />
          </div>
        </div>
      );
    }

export default BookManagement;

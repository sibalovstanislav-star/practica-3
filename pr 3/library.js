class Library {
    constructor({ books, users, loans }) {
        this.books = books;
        this.users = users;
        this.loans = loans;
        this.currentUser = null;
    }

    find({ query = "", genre = "", sortKey = null, sortDir = 1 } = {}) {
        const q = query.trim().toLowerCase();

        let result = this.books.filter(book => {
            const matchesQuery = !q ||
                book.title.toLowerCase().includes(q) ||
                book.author.toLowerCase().includes(q);
            const matchesGenre = !genre || book.genre === genre;
            return matchesQuery && matchesGenre;
        });

        if (sortKey) {
            result = [...result];
            result.sort((a, b) => {
                const va = a[sortKey];
                const vb = b[sortKey];
                let cmp = 0;

                if (typeof va === "string" && typeof vb === "string") {
                    cmp = va.localeCompare(vb, "ru");
                } else {
                    cmp = va - vb;
                }

                return cmp * sortDir;
            });
        }

        return result;
    }

    takeBook(bookId) {
        if (!this.currentUser) {
            throw new Error("Войдите, чтобы взять книгу");
        }

        const book = this.books.find(b => b.id === bookId);
        if (!book) {
            throw new Error("Книга не найдена");
        }
        if (!book.available) {
            throw new Error("Книга уже выдана");
        }

        const maxId = this.loans.length ?
            Math.max(...this.loans.map(l => l.id)) :
            0;

        const today = new Date().toISOString().slice(0, 10);

        const loan = {
            id: maxId + 1,
            userId: this.currentUser.id,
            bookId: book.id,
            takenAt: today,
            returnedAt: null,
            rating: null
        };

        this.loans.push(loan);
        book.available = false;

        return loan;
    }

    getActiveLoans(userId) {
        return this.loans.filter(
            l => l.userId === userId && l.returnedAt === null
        );
    }
}
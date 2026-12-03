const library = new Library({ books, users, loans });
library.currentUser = users[0]; // по заданию 3.5

const state = {
    query: "",
    genre: "",
    sortKey: null,
    sortDir: 1
};

function createRow(book) {
    const tr = document.createElement("tr");
    tr.className = "book";
    tr.dataset.id = book.id;
    tr.dataset.genre = book.genre;
    tr.dataset.available = book.available;

    const cells = [
        { className: "title", text: book.title },
        { className: "author", text: book.author },
        { className: "year", text: book.year },
        { className: "genre", text: book.genre },
        { className: "rating", text: book.rating }
    ];

    cells.forEach(({ className, text }) => {
        const td = document.createElement("td");
        td.className = className;
        td.textContent = text;
        tr.append(td);
    });

    const actionTd = document.createElement("td");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "take";

    if (book.available) {
        btn.textContent = "Взять";
        btn.addEventListener("click", () => take(book.id));
    } else {
        btn.textContent = "Выдана";
        btn.disabled = true;
    }

    actionTd.append(btn);
    tr.append(actionTd);

    return tr;
}

function renderCatalog(books) {
    const tbody = document.querySelector("#books tbody");
    tbody.innerHTML = "";

    const fragment = document.createDocumentFragment();
    books.forEach(book => fragment.append(createRow(book)));
    tbody.append(fragment);
}

function renderMyBooks() {
    const list = document.getElementById("my-list");
    list.innerHTML = "";

    if (!library.currentUser) return;

    const activeLoans = library.getActiveLoans(library.currentUser.id);
    const template = document.getElementById("my-book-template");
    const fragment = document.createDocumentFragment();

    activeLoans.forEach(loan => {
        const book = library.books.find(b => b.id === loan.bookId);
        if (!book) return;

        const clone = template.content.cloneNode(true);
        const li = clone.querySelector("li");
        li.dataset.bookId = book.id;
        clone.querySelector(".title").textContent = book.title;
        clone.querySelector(".due").textContent = `взята ${loan.takenAt}`;
        fragment.append(clone);
    });

    list.append(fragment);
}

function refresh() {
    const filteredBooks = library.find(state);
    renderCatalog(filteredBooks);
    renderMyBooks();
}

function take(bookId) {
    try {
        library.takeBook(bookId);
        refresh();
    } catch (e) {
        alert(e.message);
    }
}

// Поиск не перезагружает страницу
document.getElementById("search-form").addEventListener("submit", (e) => {
    e.preventDefault();
});

// Поле поиска
document.querySelector('#search-form input[name="q"]').addEventListener("input", (e) => {
    state.query = e.target.value;
    refresh();
});

// Выбор жанра
document.querySelector('#search-form select[name="genre"]').addEventListener("change", (e) => {
    state.genre = e.target.value;
    refresh();
});

// Сортировка по клику на заголовок
document.querySelectorAll("th[data-sort]").forEach(th => {
    th.addEventListener("click", () => {
        const key = th.dataset.sort;

        if (state.sortKey === key) {
            state.sortDir *= -1;
        } else {
            state.sortKey = key;
            state.sortDir = 1;
        }

        refresh();
    });
});


refresh();
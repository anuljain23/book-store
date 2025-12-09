const INDICES = Object.freeze({
    BOOKS: 'books',
})

const SAMPLE_BOOKS = [
    { title: "The Hobbit", author: "J. R. R. Tolkien", category: "Fantasy", "published_date": "1937-09-21" },
    { title: "The Fellowship of the Ring", author: "J. R. R. Tolkien", category: "Fantasy", "published_date": "1954-07-29" },
    { title: "To Kill a Mockingbird", author: "Harper Lee", category: "Fiction", "published_date": "1960-07-11" },
    { title: "1984", author: "George Orwell", category: "Dystopian", "published_date": "1949-06-08" },
    { title: "Harry Potter and the Philosopher's Stone", author: "J.K. Rowling", category: "Fantasy", "published_date": "1997-06-26" },
    { title: "Harry Potter and the Chamber of Secrets", author: "J.K. Rowling", category: "Fantasy", "published_date": "1998-07-02" },
    { title: "Pride and Prejudice", author: "Jane Austen", category: "Romance", "published_date": "1813-01-28" },
    { title: "The Great Gatsby", author: "F. Scott Fitzgerald", category: "Fiction", "published_date": "1925-04-10" },
    { title: "Moby Dick", author: "Herman Melville", category: "Adventure", "published_date": "1851-10-18" },
    { title: "Brave New World", author: "Aldous Huxley", category: "Dystopian", "published_date": "1932-08-31" }
]

const PAGE_SIZE = 10;

module.exports = {
    INDICES,
    SAMPLE_BOOKS,
    PAGE_SIZE,
}
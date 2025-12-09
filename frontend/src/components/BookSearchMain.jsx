import { useSearch } from '../context/SearchContext';
import SearchBar from './SearchBar';
import BookCard from './BookCard';
import Aggregations from './Aggregations';
import Loader from './Loader';

const BookSearchMain = () => {
    // getter and setters for states form SearchContext
    const {
        query,
        author,
        category,
        currentPage,
        totalPages,
        books,
        aggregations,
        isLoading,
        error,
        handleSearch,
        setCurrentPage,
        setAuthor
    } = useSearch();

    // handle click on aggregation pill
    const handleAggregationSelect = (key, type) => {
        // update author filter in context and trigger a new search
        setAuthor(key);
        handleSearch(query, key, category, 1)
    };

    return (
        <div className="app-container">
            {/* Application Header */}
            <header className="app-header">
                <h1>Book Finder</h1>
            </header>

            <main>
                {/* SearchBar */}
                <SearchBar />

                {/* Search Results */}
                <section className="results-section">
                    <h2>Search Results</h2>
                    {error && <div className="error-message">
                        {error}
                    </div>}

                    {isLoading ? (
                        <Loader />
                    ) : books.length > 0 ? (
                        <>
                            <div className="book-list-grid">
                                {books.map((book, index) => (
                                    <BookCard key={book.id || `${book.title}-${index}`} book={book} />
                                ))}
                            </div>

                            {/* Pagination */}
                            <div className="pagination">
                                <button
                                    onClick={() => setCurrentPage(currentPage - 1)}
                                    disabled={currentPage === 1}
                                    className="page-button"
                                >
                                    {`<`}
                                </button>
                                <span>
                                    Page {currentPage} of {totalPages}
                                </span>
                                <button
                                    onClick={() => setCurrentPage(currentPage + 1)}
                                    disabled={currentPage === totalPages || totalPages === 0}
                                    className="page-button"
                                >
                                    {`>`}
                                </button>
                            </div>
                        </>
                    ) : (
                        !error && (
                            <div className="no-results">
                                No books found matching your query. Try a different term or filter.
                            </div>
                        )
                    )}
                </section>

                {/* Authors and Years aggregation display */}
                <section className="aggregations-section">
                    <h2>Search Groupings</h2>
                    <div className="aggregation-display-row">
                        <Aggregations
                            title="Books by Author"
                            aggregations={aggregations.authors}
                            onSelect={(key) => handleAggregationSelect(key, 'author')}
                        />
                        <Aggregations
                            title="Books by Year"
                            aggregations={aggregations.years}
                            onSelect={(key) => handleAggregationSelect(key, 'year')}
                        />
                    </div>
                </section>

            </main>
        </div>
    );
};

export default BookSearchMain
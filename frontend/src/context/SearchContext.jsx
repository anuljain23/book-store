import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { searchBooks } from '../api';

const SearchContext = createContext();

export const SearchProvider = ({ children }) => {
    const [query, setQuery] = useState('');
    const [author, setAuthor] = useState('');
    const [category, setCategory] = useState('');
    const [currentPage, setCurrentPageState] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [books, setBooks] = useState([]);
    const [aggregations, setAggregations] = useState({
        authors: [],
        years: [],
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    // search function to get results based on query and filters with useCallback to memoize the function
    const handleSearch = useCallback(
        async (nextQuery = '', nextAuthor = '', nextCategory = '', page = 1) => {
            setIsLoading(true)
            setError(null)
            try {
                const response = await searchBooks({ // call search API to get results of query
                    query: nextQuery,
                    author: nextAuthor,
                    category: nextCategory,
                    page,
                })
                const {
                    books: nextBooks = [],
                    totalPages: nextTotalPages = 1,
                    aggregations: nextAggs = {},
                } = response || {}
                setBooks(nextBooks)
                setTotalPages(nextTotalPages)
                setAggregations({
                    authors: nextAggs.authors || [],
                    years: nextAggs.years,
                })
                setQuery(nextQuery)
                setAuthor(nextAuthor)
                setCategory(nextCategory)
                setCurrentPageState(page)
            } catch (err) {
                console.error('Search error:', err)
                setError(err?.message || 'Failed to fetch books. Please try again.');
            } finally {
                setIsLoading(false)
            }
        }, []
    );
    // set page and page number
    const setCurrentPage = (page) => {
        if (page === currentPage || page < 1 || page > totalPages)
            return;
        handleSearch(query, author, category, page)
    };
    // clean all applied filters
    const resetFilters = () => {
        handleSearch('', '', '', 1)
    }

    useEffect(() => {
        handleSearch('', '', '', 1);
    }, [handleSearch]);

    const value = {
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
        resetFilters,
        setAuthor,
        setCategory,
        setQuery,
        setCurrentPage,
    };
    return <SearchContext.Provider value={value}>{children}</SearchContext.Provider>;
}

// wrapper hook on top of useContext to make context safer to use
export const useSearch = () => {
    const ctx = useContext(SearchContext);
    if (!ctx) {
        throw new Error('useSearch must be used within a SearchProvider');
    }
    return ctx;
};

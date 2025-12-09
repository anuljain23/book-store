import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSearch } from '../context/SearchContext';
import { getAutocompleteSuggestions } from '../api';
import { AUTHORS, CATEGORIES } from '../utils/constants';

// debounce function to prevent unneccessary calls to autocamplete/suggestions API
const debounce = (fn, delay) => {
    let timer;
    return (...args) => {
        clearTimeout(timer)
        timer = setTimeout(() => fn(...args), delay)
    }
};

const SearchBar = () => {
    // getter and setters for states form SearchContext
    const {
        query,
        author,
        category,
        handleSearch,
        resetFilters,
        setQuery,
        setAuthor,
        setCategory
    } = useSearch()
    // state for searchbar component
    const [localQuery, setLocalQuery] = useState(query)
    const [suggestions, setSuggestions] = useState([])
    const [loadingSuggestions, setLoadingSuggestions] = useState(false)
    const [dropdownVisible, setDropdownVisible] = useState(false)

    const requestId = useRef(0)
    const dropdownRef = useRef(null)

    // side effect to update localQuery on changing query(search bar text) 
    useEffect(() => {
        setLocalQuery(query);
    }, [query])

    // get suggestions from autocomplete API
    const fetchSuggestions = useCallback(
        debounce(async (text, id) => {
            if (text.length < 3) {
                return;
            }
            setLoadingSuggestions(true);
            try {
                const list = await getAutocompleteSuggestions(text);
                if (id === requestId.current) {
                    setSuggestions(list)
                    setDropdownVisible(true)
                }
            } catch {
                if (id === requestId.current) {
                    setSuggestions([])
                }
            } finally {
                if (id === requestId.current) {
                    setLoadingSuggestions(false)
                }
            }
        }, 1000), []
    );

    // handle query state on keyup
    const handleQueryChange = (e) => {
        const text = e.target.value
        setLocalQuery(text)

        // If query becomes empty → do NOT call autocomplete or search
        if (text.trim() === "") {
            setSuggestions([])
            setDropdownVisible(false)
            setLoadingSuggestions(false)
            return;
        }
        // autocomplete should start only from 3 characters
        if (text.length < 3) {
            setSuggestions([])
            setDropdownVisible(false)
            return;
        }
        requestId.current++
        fetchSuggestions(text, requestId.current)
    }
    // main search/searchBar
    const runSearchNow = () => {
        //clean query before calling API
        const q = localQuery.trim()

        if (q === "" && author === "" && category === "") {
            // Completely ignore search attempts if no filter is selected and query is empty
            setDropdownVisible(false)
            return;
        }

        setQuery(q)
        handleSearch(q, author, category, 1)
        setDropdownVisible(false)
    }
    // handle dropdown selection of auto complete suggestios
    const handleSuggestionClick = (s) => {
        setLocalQuery(s)
        setQuery(s)
        handleSearch(s, author, category, 1)
        setDropdownVisible(false)
    }
    // handle filters
    const handleAuthorFilter = (e) => {
        const newAuthor = e.target.value
        setAuthor(newAuthor)
        const q = localQuery.trim()
        if (q !== "") handleSearch(q, newAuthor, category, 1)
    }
    const handleCategoryFilter = (e) => {
        const newCat = e.target.value
        setCategory(newCat)
        const q = localQuery.trim()
        if (q !== "") handleSearch(q, author, newCat, 1)
    }
    // reste all filters
    const clearAll = () => {
        resetFilters()
        setLocalQuery('')
        setSuggestions([])
        setDropdownVisible(false)
    }
    // close dropdown when clicked outside of dropdown
    useEffect(() => {
        const handler = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setDropdownVisible(false)
            }
        }
        document.addEventListener("click", handler)
        return () => document.removeEventListener("click", handler)
    }, [])

    return (
        <div className="search-bar-container" ref={dropdownRef}>

            {/* Search Input */}
            <div className="main-input-group">
                <input
                    type="text"
                    value={localQuery}
                    placeholder="Search books…"
                    onChange={handleQueryChange}
                    onKeyDown={(e) => e.key === "Enter" && runSearchNow()}
                    className="search-input"
                />
                <button className="search-button" onClick={runSearchNow}>
                    🔍 Search
                </button>
            </div>

            {/* Suggestions Dropdown */}
            {(dropdownVisible || loadingSuggestions) && (
                <div className="autocomplete-dropdown">
                    {/* Loader */}
                    {loadingSuggestions && (
                        <div className="dropdown-loader">
                            <div className="spinner-mini"></div>
                            <span>Searching…</span>
                        </div>
                    )}
                    {/* Suggestions */}
                    {!loadingSuggestions && suggestions.length > 0 && (
                        <ul className="dropdown-list">
                            {suggestions.map((s, i) => (
                                <li
                                    key={i}
                                    className="dropdown-item"
                                    onClick={() => handleSuggestionClick(s.title || s)}
                                >
                                    {s.title || s}
                                </li>
                            ))}
                        </ul>
                    )}
                    {/* No results */}
                    {!loadingSuggestions && suggestions.length === 0 && (
                        <div className="dropdown-no-results">No suggestions</div>
                    )}
                </div>
            )}

            {/* Filters */}
            <div className="filter-group">
                {/* Authors */}
                <select value={author} className="filter-select" onChange={handleAuthorFilter}>
                    <option value="">Filter by Author</option>
                    {AUTHORS.map((a, i) => (
                        <option key={i} value={a}>{a}</option>
                    ))}
                </select>
                {/* Categories */}
                <select value={category} className="filter-select" onChange={handleCategoryFilter}>
                    <option value="">Filter by Category</option>
                    {CATEGORIES.map((c, i) => (
                        <option key={i} value={c}>{c}</option>
                    ))}
                </select>
                {/* Reset all filters */}
                <button className="reset-button" onClick={clearAll}>
                    Clear Filters
                </button>
            </div>
        </div>
    );
};

export default SearchBar;
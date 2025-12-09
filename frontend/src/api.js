import { API_BASE, PER_PAGE } from "./utils/constants";

// API call for search API
export async function searchBooks({ query, author, category, page }) {
    // query -> required
    // author, category -> optional
    const payload = {
        query: query || "",
        author: author || "",
        category: category || "",
        page: page || 1,
        perPage: PER_PAGE,
    }
    const res = await fetch(`${API_BASE}/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    })
    if (!res.ok) {
        throw new Error("Search request failed");
    }
    const data = await res.json()
    // extracting aggregation for author and years
    const authorBuckets = data.aggregations?.authors || []
    const yearBuckets = data.aggregations?.years || []

    return {
        books: data.hits || [],
        totalPages: Math.ceil((data.total || 0) / PER_PAGE), // calculating number of pages based on response count
        // Normalizing the aggregated results
        aggregations: {
            authors: authorBuckets.map((b) => ({
                key: b.key,
                count: b.count ?? b.doc_count,
            })),
            years: yearBuckets.map((b) => ({
                key: b.key,
                count: b.count ?? b.doc_count,
            }))
        }
    }
}

// autocomplete/suggestions API
export async function getAutocompleteSuggestions(query) {
    // query lenght must be greater than equal to 3 to get meaningful suggestions
    if (!query || query.length < 3) {
        return [];
    }
    const res = await fetch(
        `${API_BASE}/autocomplete?q=${encodeURIComponent(query)}`,
        { method: "GET" }
    )
    if (!res.ok) {
        return [];
    }
    const data = await res.json()
    // Convert backend objects → strings list for frontend UI
    return (data.suggestions || []).map((s) => s.title)
}

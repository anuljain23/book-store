const express = require('express');
const router = express.Router();
const client = require('../config/esConfig');
const { PAGE_SIZE, INDICES } = require('../utils/constants');

// search route with pagination and optional author and category fields
router.post("/search", async (req, res) => {
    const {
        query = "",
        category,
        author,
        page = 1,
        perPage = PAGE_SIZE,
    } = req.body
    const from = (page - 1) * perPage
    const must = []
    // if author filter is selected
    if (author) {
        must.push(
            { match_phrase: { "author": author } } // author is analysed field, so querying with match_phase or match
        )
    }
    // if category filter is selected
    if (category) {
        must.push(
            { term: { category } }
        )
    }
    // query to search in multiple fields with fuzziness and phonetic
    const should = [
        {
            multi_match: {
                query,
                fields: [
                    "title^10",             // highest priority to title field
                    "author^5",             // lower priority to author field
                    "title.suggest^3",
                    "author.suggest^2",
                ],
                fuzziness: "AUTO",
                operator: "and",
                type: "best_fields",
            },
        },
        {
            multi_match: {
                query,
                fields: ["title^8", "author^3"],
                type: "phrase_prefix",
            },
        },
        {
            multi_match: {
                query,
                fields: ["title.phonetic^0.3", "author.phonetic^0.2"],
                type: "most_fields",
            },
        }
    ]

    const body = {
        from,
        size: perPage,
        query: {
            bool: {
                must,
                should,
                minimum_should_match: 1,
            },
        },
        aggs: {
            authors: {
                terms: { field: "author.keyword", size: 10 },
            }
        }
    }
    try {
        const result = await client.search({
            index: "books",
            body
        })
        const hits = result?.hits?.hits?.map((hit) => ({
            id: hit._id,
            ...hit._source,
        })) || [];
        const total = result?.hits?.total?.value || 0;
        // Aggregating book count by published year
        const yearsMap = {}  // mapping publication year to count of books in that year 
        hits.forEach(book => {
            const date = book.published_date;
            if (!date) {
                return;
            }
            const year = new Date(date).getFullYear(); // get date in yyyy format
            if (!year || year === "Invalid Date") {
                return;
            }
            yearsMap[year] = (yearsMap[year] || 0) + 1
        })
        const yearsAgg = Object.entries(yearsMap).map(([key, count]) => ({
            key,
            doc_count: count
        }));
        // Aggregating count of books published by each author
        let authorsAgg = [];
        // if (!author) {
        // Build dynamic aggregation based on hits
        const countMap = {};

        hits.forEach((book) => {
            const a = book.author;
            if (!a) return;
            countMap[a] = (countMap[a] || 0) + 1;
        });

        authorsAgg = Object.entries(countMap).map(([key, count]) => ({
            key,
            count
        }));
        // }
        // else {
        //     // Use ES aggregation when author filter applied
        //     authorsAgg = result.aggregations?.authors?.buckets || [];
        // }
        const aggregations = {
            authors: authorsAgg,
            years: yearsAgg
        }
        res.json({ total, hits, aggregations })
    } catch (err) {
        console.error("Error in search API:", err)
        res.status(500).json({ message: "Error in search API", error: err.message })
    }
});

// route for autocomplete/suggestions
router.get('/autocomplete', async (req, res) => {
    try {
        const q = req.query.q || '';
        if (!q) {
            return res.json({ suggestions: [] })
        }
        const searchResp = await client.search({
            index: INDICES.BOOKS,
            body: {
                size: 5,
                _source: ['title', 'author'],
                query: {
                    bool: {
                        should: [
                            // highest priority for title prefix match
                            {
                                match_phrase_prefix: {
                                    "title.suggest": {
                                        query: q,
                                        boost: 10
                                    }
                                }
                            },
                            // lower priority for author prefix match
                            {
                                match_phrase_prefix: {
                                    "author.suggest": {
                                        query: q,
                                        boost: 3
                                    }
                                }
                            },
                            // fuzzy matching for typos
                            {
                                match: {
                                    "title": {
                                        query: q,
                                        fuzziness: "AUTO",
                                        boost: 2
                                    }
                                }
                            },
                            // Phonetic fallback
                            {
                                match: {
                                    "title.phonetic": {
                                        query: q,
                                        boost: 0.2
                                    }
                                }
                            }
                        ],
                        minimum_should_match: 1
                    }
                }
            }
        })
        const suggestions = (searchResp?.hits?.hits || []).map(hit => ({
            title: hit._source.title,
            author: hit._source.author
        }))
        res.json({ suggestions });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error in autocomplete API' });
    }
})

module.exports = router;
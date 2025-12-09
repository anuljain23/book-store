const client = require("../config/esConfig");
const { SAMPLE_BOOKS, INDICES } = require("./constants");

const books = SAMPLE_BOOKS

// inserting data to ES Index (books)
const insertData = async () => {
    const body = []
    books.forEach((book, idx) => {
        body.push({ index: { _index: INDICES.BOOKS, _id: idx + 1 } })
        body.push(book)
    })
    try {
        const response = await client.bulk({ refresh: true, body })
        console.log('Insert completed', response.errors ? 'with errors' : 'ok')
    } catch (err) {
        console.error(err)
    }
}

insertData()
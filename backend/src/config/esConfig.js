require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') })
const { Client } = require('@elastic/elasticsearch')

const ELASTIC_URL = process.env.ELASTIC_URL
const ELASTIC_KEY = process.env.ELASTIC_KEY

const client = new Client({
    node: ELASTIC_URL,
    auth: {
        apiKey: ELASTIC_KEY
    },
    serverMode: 'serverless'
})

module.exports = client
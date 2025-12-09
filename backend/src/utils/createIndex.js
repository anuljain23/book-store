const client = require('../config/esConfig');

const createIndex = async () => {
    const index = 'books';
    //checking if index exists
    const exists = await client.indices.exists({ index });

    // if index already exists, deleting old index and creating a new index
    if (exists) {
        console.log(`Index exists. Deleting and recreating ${index}`);
        await client.indices.delete({ index });
    }

    // creating index
    await client.indices.create({
        index,
        body: {
            mappings: {
                properties: {
                    title: {
                        type: 'text',
                        analyzer: 'standard',
                        fields: {
                            suggest: { type: 'text', analyzer: 'autocomplete' },
                            phonetic: { type: 'text', analyzer: 'phonetic_analyzer' }
                        }
                    },
                    author: {
                        type: 'text',
                        analyzer: 'standard',
                        fields: {
                            suggest: { type: 'text', analyzer: 'autocomplete' },
                            phonetic: { type: 'text', analyzer: 'phonetic_analyzer' }
                        }
                    },
                    category: { type: 'keyword' },
                    published_date: { type: 'date' }
                }
            },
            settings: {
                analysis: {
                    filter: {
                        autocomplete_edge: { type: 'edge_ngram', min_gram: 2, max_gram: 20 },
                        my_phonetic: { type: 'phonetic', encoder: 'double_metaphone', replace: false }
                    },
                    analyzer: {
                        autocomplete: { tokenizer: 'standard', filter: ['lowercase', 'autocomplete_edge'] },
                        phonetic_analyzer: { tokenizer: 'standard', filter: ['lowercase', 'my_phonetic'] }
                    },
                    normalizer: {
                        lowercase_normalizer: { type: 'custom', filter: ['lowercase'] }
                    }
                }
            }
        }
    });
    console.log('Index created', index);
}

createIndex().catch(err => { console.error(err); process.exit(1); });

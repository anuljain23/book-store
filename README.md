# Book Store Application  
A full-stack book search application built using **Node.js**, **Express**, **Elasticsearch Cloud (Serverless)**, **React.js** and **MUI**.

This project demonstrates real-world search features including full-text search, fuzzy search, phonetic search, autocomplete suggestions, author filtering, category filtering, aggregation analytics, and pagination.

---

# Features

### Search
- Search across **title** and **author**
- **Fuzzy search** for typo tolerance
- **Autocomplete suggestions** as the user types
- **Phonetic search**

### Filters
- Filter results by **category**
- Filter results by **author**

### Aggregations
- Count books by **author**
- Count books by **year of publication**

### Pagination
- Simple **Next / Prev** pagination

### Frontend UI
- Built using **React.js**
- Styled with **CSS**
- **Material UI Cards**
- Clean interface

---

# 1. Backend Setup (Node.js + Elasticsearch Cloud)

## 1.1 Install Dependencies

```bash
cd backend
npm install
```

---

# 1.2 Configure Environment Variables (`.env`)

Create a `.env` file inside the **backend/** folder:

```
PORT=4000

# Elasticsearch Cloud Serverless endpoint
ELASTIC_URL=https://<your-deployment-id>.<region>.aws.elastic.cloud:443

# API Key from Elasticsearch Cloud
ELASTIC_KEY=your_elasticsearch_cloud_api_key
```

### To get these values:

### **Elastic URL**
Go to  
**Elastic Cloud → Your Deployment → Copy Elasticsearch Endpoint**

Example:

```
https://my-deployment-1234.us-east-1.aws.elastic.cloud:443
```

### **Elastic API Key**
Navigate to:

**Elastic Cloud → Security → API Keys → Create API Key**

Copy the generated key and paste into `.env` as:

```
ELASTIC_KEY=abc123xyz456....
```

✔ No username/password required  
✔ Serverless requires API key authentication

---

# 1.3 Create Elasticsearch Index (Books Mapping)

You have **two options** to create the index:

---

## **OPTION A — Use Elastic Cloud Dev Tools**
Open **Elastic Cloud → Dev Tools** and paste:

```json
PUT books
{
  "settings": {
    "analysis": {
      "filter": {
        "autocomplete_edge": {
          "type": "edge_ngram",
          "min_gram": 2,
          "max_gram": 20
        },
        "my_phonetic": {
          "type": "phonetic",
          "encoder": "double_metaphone",
          "replace": false
        }
      },
      "analyzer": {
        "autocomplete": {
          "tokenizer": "standard",
          "filter": [
            "lowercase",
            "autocomplete_edge"
          ]
        },
        "phonetic_analyzer": {
          "tokenizer": "standard",
          "filter": [
            "lowercase",
            "my_phonetic"
          ]
        }
      },
      "normalizer": {
        "lowercase_normalizer": {
          "type": "custom",
          "filter": ["lowercase"]
        }
      }
    }
  },
  "mappings": {
    "properties": {
      "title": {
        "type": "text",
        "analyzer": "standard",
        "fields": {
          "suggest": {
            "type": "text",
            "analyzer": "autocomplete"
          },
          "phonetic": {
            "type": "text",
            "analyzer": "phonetic_analyzer"
          }
        }
      },
      "author": {
        "type": "text",
        "analyzer": "standard",
        "fields": {
          "suggest": {
            "type": "text",
            "analyzer": "autocomplete"
          },
          "phonetic": {
            "type": "text",
            "analyzer": "phonetic_analyzer"
          }
        }
      },
      "category": {
        "type": "keyword",
        "normalizer": "lowercase_normalizer"
      },
      "published_date": {
        "type": "date"
      }
    }
  }
}
```
---

## **OPTION B — Use Script: `createIndex.js` (Automatic)**

Run:

```bash
node src/utils/createIndex.js
```

This script automatically:

- Connects to Elasticsearch Cloud  
- Creates the `books` index  
- Applies the mapping/configuration  

---

# 1.4 Insert Sample Books

You have **two options** to insert data into books the index:

---

## **OPTION A — Use Elastic Cloud Dev Tools**

On **Elasticsearch's dev tool**, run:
```json
POST _bulk
{ "index": { "_index": "books", "_id": 1 } }
{ "title": "The Hobbit", "author": "J. R. R. Tolkien", "category": "Fantasy", "published_date": "1937-09-21" }
{ "index": { "_index": "books", "_id": 2 } }
{ "title": "The Fellowship of the Ring", "author": "J. R. R. Tolkien", "category": "Fantasy", "published_date": "1954-07-29" }
{ "index": { "_index": "books", "_id": 3 } }{ "title": "To Kill a Mockingbird", "author": "Harper Lee", "category": "Fiction", "published_date": "1960-07-11" }
{ "index": { "_index": "books", "_id": 4 } }
{ "title": "1984", "author": "George Orwell", "category": "Dystopian", "published_date": "1949-06-08" }
{ "index": { "_index": "books", "_id": 5 } }
{ "title": "Harry Potter and the Philosopher's Stone", "author": "J.K. Rowling", "category": "Fantasy", "published_date": "1997-06-26" }
{ "index": { "_index": "books", "_id": 6 } }
{ "title": "Harry Potter and the Chamber of Secrets", "author": "J.K. Rowling", "category": "Fantasy", "published_date": "1998-07-02" }
{ "index": { "_index": "books", "_id": 7 } }
{ "title": "Pride and Prejudice", "author": "Jane Austen", "category": "Romance", "published_date": "1813-01-28" }
{ "index": { "_index": "books", "_id": 8 } }
{ "title": "The Great Gatsby", "author": "F. Scott Fitzgerald", "category": "Fiction", "published_date": "1925-04-10" }
{ "index": { "_index": "books", "_id": 9 } }
{ "title": "Moby Dick", "author": "Herman Melville", "category": "Adventure", "published_date": "1851-10-18" }
{ "index": { "_index": "books", "_id": 10 } }
{ "title": "Brave New World", "author": "Aldous Huxley", "category": "Dystopian", "published_date": "1932-08-31" }
```

## **OPTION B — Use Script: `insertData.js` (Automatic)**
---
Run:

```bash
node src/utils/insertData.js
```

This script automatically:

- Connects to Elasticsearch Cloud  
- Insert smaple books data to `books` index  
- Uses `SAMPLE_BOOKS` constanr from src/utils/constants.js

---

# 🌍 1.5 Start the Backend Server

```bash
npm start
```

Backend will start on:

```
http://localhost:4000
```

(or the PORT defined in `.env`)

---

# 🖥 2. Frontend Setup (React + MUI)

## Install Dependencies

```bash
cd frontend
npm install
npm install axios lodash.debounce @mui/material @emotion/react @emotion/styled @mui/icons-material
```

Start frontend:

```bash
npm start
```

Runs on:

```
http://localhost:3000
```

---

# UI Features

### SearchBar Component
- MUI TextFields  
- Autocomplete dropdown  
- Author & Category filter  

### Results Component
- MUI Cards for each book  
- Pagination

### Aggregations Component
- Author count  
- Year-wise publication count  

---

# How to Run Everything

### Start **Elasticsearch Cloud Serverless**  
(Create deployment → copy URL + API Key)

### Create `.env` file in backend  
Add:

```
PORT=4000
ELASTIC_URL=https://<your-cloud-endpoint>
ELASTIC_KEY=<your-api-key>
```

### Create index (Dev Tools)  
Paste mapping above.

### Insert books data
```bash
node src/utils/seedBooks.js
```

### Start backend  
```bash
npm start
```

### Start frontend  
```bash
npm start
```

# License
This project is for interview/assessment/demo purposes.
import React from 'react';

// Card component to display book info in individual cards
const BookCard = ({ book }) => {
    const {
        title = 'Untitled',
        author = 'Unknown author',
        category = 'Uncategorized',
        published_date: publishedDate,
    } = book || {}

    return (
        <div className="book-card">
            <div className="card-header">
                <span className="icon">📚</span>
                <h3 className="card-title">{title}</h3>
            </div>
            <p>
                <strong>Author:</strong> {author}
            </p>
            <p>
                <strong>Category:</strong>{' '}
                <span className="category-tag">{category}</span>
            </p>
            {publishedDate && (
                <p className="published-date">Published: {publishedDate}</p>
            )}
        </div>
    );
};

export default BookCard;
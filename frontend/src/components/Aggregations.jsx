import React from 'react';

// Component to display aggregated results in form of pills/tags
const Aggregations = ({ title, aggregations }) => {
    const safeAggregations = Array.isArray(aggregations) ? aggregations : []

    return (
        <div className="aggregation-group">
            <h4>{title}</h4>
            <div className="pills-container">
                {safeAggregations.length > 0 ? (
                    safeAggregations.map((agg) => (
                        <button
                            key={agg.key}
                            className="pill"
                            type="button"
                        >
                            {agg.key} ({agg.count})
                        </button>
                    ))
                ) : (
                    <span className="no-pills">No current groupings.</span>
                )}
            </div>
        </div>
    );
};

export default Aggregations;

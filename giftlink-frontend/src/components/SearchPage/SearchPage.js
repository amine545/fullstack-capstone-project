import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import {urlConfig} from '../../config';
import './SearchPage.css';

function SearchPage() {

    //Task 1: Define state variables for the search query, age range, and search results.
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedCondition, setSelectedCondition] = useState('');
    const [ageRange, setAgeRange] = useState(10);
    const [searchResults, setSearchResults] = useState([]);
    const categories = ['Bedroom', 'Kitchen', 'Living', 'Living Room', 'Office', 'Office Furniture'];
    const conditions = ['New', 'Like New', 'Older'];

    useEffect(() => {
        // fetch all products
        const fetchProducts = async () => {
            try {
                let url = `${urlConfig.backendUrl}/api/gifts`
                console.log(url)
                const response = await fetch(url);
                if (!response.ok) {
                    //something went wrong
                    throw new Error(`HTTP error; ${response.status}`)
                }
                const data = await response.json();
                setSearchResults(data);
            } catch (error) {
                console.log('Fetch error: ' + error.message);
            }
        };

        fetchProducts();
    }, []);


    // Task 2. Fetch search results from the API based on user inputs.
    const fetchSearchResults = async () => {
        try {
            const params = new URLSearchParams();
            params.append('name', searchQuery);
            if (selectedCategory) {
                params.append('category', selectedCategory);
            }
            if (selectedCondition) {
                params.append('condition', selectedCondition);
            }
            params.append('age_years', ageRange);

            const response = await fetch(`${urlConfig.backendUrl}/api/search?${params.toString()}`);
            if (!response.ok) {
                throw new Error(`HTTP error: ${response.status}`);
            }
            const data = await response.json();
            setSearchResults(data);
        } catch (error) {
            console.log('Fetch error: ' + error.message);
        }
    };

    const navigate = useNavigate();

    const goToDetailsPage = (productId) => {
        // Task 6. Enable navigation to the details page of a selected gift.
        navigate(`/app/product/${productId}`);
    };




    return (
        <div className="container mt-5">
            <div className="row justify-content-center">
                <div className="col-md-6">
                    <div className="filter-section mb-3 p-3 border rounded">
                        <h5>Filters</h5>
                        <div className="d-flex flex-column">
                            {/* Task 3: Dynamically generate category and condition dropdown options.*/}
                            <select
                                className="form-select dropdown-filter mb-2"
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                            >
                                <option value="">All Categories</option>
                                {categories.map((category) => (
                                    <option key={category} value={category}>{category}</option>
                                ))}
                            </select>
                            <select
                                className="form-select dropdown-filter mb-2"
                                value={selectedCondition}
                                onChange={(e) => setSelectedCondition(e.target.value)}
                            >
                                <option value="">All Conditions</option>
                                {conditions.map((condition) => (
                                    <option key={condition} value={condition}>{condition}</option>
                                ))}
                            </select>
                            {/* Task 4: Implement an age range slider and display the selected value. */}
                            <label htmlFor="ageRange" className="form-label">Maximum age: {ageRange} years</label>
                            <input
                                id="ageRange"
                                className="form-range age-range-slider"
                                type="range"
                                min="0"
                                max="10"
                                value={ageRange}
                                onChange={(e) => setAgeRange(e.target.value)}
                            />
                        </div>
                    </div>
                    {/* Task 7: Add text input field for search criteria*/}
                    <input
                        type="text"
                        className="form-control search-input mb-3"
                        placeholder="Search gifts"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    {/* Task 8: Implement search button with onClick event to trigger search:*/}
                    <button className="btn btn-primary search-button mb-4" onClick={fetchSearchResults}>
                        Search
                    </button>
                    {/*Task 5: Display search results and handle empty results with a message. */}
                    {searchResults.length === 0 ? (
                        <div className="alert alert-info no-products-found">No products found</div>
                    ) : (
                        <div className="row">
                            {searchResults.map((gift) => (
                                <div key={gift.id} className="col-12 mb-3">
                                    <div className="card search-results-card" onClick={() => goToDetailsPage(gift.id)}>
                                        <div className="row g-0">
                                            <div className="col-md-4">
                                                {gift.image ? (
                                                    <img src={gift.image} className="img-fluid rounded-start search-result-image" alt={gift.name} />
                                                ) : (
                                                    <div className="no-image-available">No Image Available</div>
                                                )}
                                            </div>
                                            <div className="col-md-8">
                                                <div className="card-body">
                                                    <h5 className="card-title">{gift.name}</h5>
                                                    <p className="card-text">{gift.category}</p>
                                                    <p className="card-text">{gift.condition}</p>
                                                    <p className="card-text"><small className="text-muted">{gift.age_years} years old</small></p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default SearchPage;

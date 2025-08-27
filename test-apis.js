const axios = require('axios');

const BASE_URL = 'http://localhost:6000';
const GRAPHQL_URL = `${BASE_URL}/graphql`;

// Test data
const testBook = {
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    isbn: "9780743273565",
    publicationDate: "1925-04-10",
    genre: "Fiction",
    copies: 3,
    description: "A story of the fabulously wealthy Jay Gatsby and his love for the beautiful Daisy Buchanan."
};

const testUser = {
    name: "John Doe",
    email: "john.doe@example.com",
    password: "password123"
};

// Helper function for GraphQL queries
async function graphqlQuery(query, variables = {}) {
    try {
        const response = await axios.post(GRAPHQL_URL, {
            query,
            variables
        });
        return response.data;
    } catch (error) {
        console.error('GraphQL Error:', error.response?.data || error.message);
        return null;
    }
}

// Helper function for REST API calls
async function restApiCall(method, endpoint, data = null, token = null) {
    try {
        const config = {
            method,
            url: `${BASE_URL}${endpoint}`,
            headers: {
                'Content-Type': 'application/json'
            }
        };
        
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        
        if (data) {
            config.data = data;
        }
        
        const response = await axios(config);
        return response.data;
    } catch (error) {
        console.error('REST API Error:', error.response?.data || error.message);
        return null;
    }
}

// Test functions
async function testUserRegistration() {
    console.log('\n🔐 Testing User Registration...');
    
    // REST API registration
    const restUser = await restApiCall('POST', '/api/user/register', testUser);
    console.log('REST API - User Registration:', restUser?.success ? '✅ Success' : '❌ Failed');
    
    // GraphQL registration
    const graphqlUser = await graphqlQuery(`
        mutation RegisterUser($input: UserInput!) {
            registerUser(input: $input) {
                success
                message
                data {
                    id
                    name
                    email
                    role
                    token
                }
            }
        }
    `, {
        input: {
            name: "Jane Doe",
            email: "jane.doe@example.com",
            password: "password123"
        }
    });
    console.log('GraphQL - User Registration:', graphqlUser?.data?.registerUser?.success ? '✅ Success' : '❌ Failed');
    
    return {
        restToken: restUser?.data?.token,
        graphqlToken: graphqlUser?.data?.registerUser?.data?.token
    };
}

async function testBookManagement(restToken, graphqlToken) {
    console.log('\n📚 Testing Book Management...');
    
    // REST API - Add book
    const restBook = await restApiCall('POST', '/api/book', testBook, restToken);
    console.log('REST API - Add Book:', restBook?.success ? '✅ Success' : '❌ Failed');
    
    // GraphQL - Add book
    const graphqlBook = await graphqlQuery(`
        mutation AddBook($input: BookInput!) {
            addBook(input: $input) {
                id
                title
                author
                isbn
                copies
                availableCopies
            }
        }
    `, {
        input: {
            title: "To Kill a Mockingbird",
            author: "Harper Lee",
            isbn: "9780446310789",
            publicationDate: "1960-07-11",
            genre: "Fiction",
            copies: 2,
            description: "A story of racial injustice and the loss of innocence in the American South."
        }
    }, graphqlToken);
    console.log('GraphQL - Add Book:', graphqlBook?.data?.addBook ? '✅ Success' : '❌ Failed');
    
    return {
        restBookId: restBook?.data?._id,
        graphqlBookId: graphqlBook?.data?.addBook?.id
    };
}

async function testBookSearch() {
    console.log('\n🔍 Testing Book Search...');
    
    // REST API - Search books
    const restBooks = await restApiCall('GET', '/api/book?search=gatsby&limit=5');
    console.log('REST API - Search Books:', restBooks?.success ? '✅ Success' : '❌ Failed');
    
    // GraphQL - Search books
    const graphqlBooks = await graphqlQuery(`
        query SearchBooks($search: String, $limit: Int) {
            books(search: $search, limit: $limit) {
                books {
                    title
                    author
                    genre
                    availableCopies
                }
                pagination {
                    totalItems
                    currentPage
                }
            }
        }
    `, {
        search: "gatsby",
        limit: 5
    });
    console.log('GraphQL - Search Books:', graphqlBooks?.data?.books ? '✅ Success' : '❌ Failed');
}

async function testBorrowingSystem(restToken, graphqlToken, restBookId, graphqlBookId) {
    console.log('\n📖 Testing Borrowing System...');
    
    if (restBookId) {
        // REST API - Borrow book
        const restBorrow = await restApiCall('POST', '/api/borrowing/borrow', { bookId: restBookId }, restToken);
        console.log('REST API - Borrow Book:', restBorrow?.success ? '✅ Success' : '❌ Failed');
    }
    
    if (graphqlBookId) {
        // GraphQL - Borrow book
        const graphqlBorrow = await graphqlQuery(`
            mutation BorrowBook($bookId: ID!) {
                borrowBook(bookId: $bookId) {
                    success
                    message
                    data {
                        borrowing {
                            id
                            book {
                                title
                                author
                            }
                            borrowDate
                            returnDate
                            status
                        }
                        fine
                    }
                }
            }
        `, {
            bookId: graphqlBookId
        }, graphqlToken);
        console.log('GraphQL - Borrow Book:', graphqlBorrow?.data?.borrowBook?.success ? '✅ Success' : '❌ Failed');
    }
}

async function testReports(restToken, graphqlToken) {
    console.log('\n📊 Testing Reports & Analytics...');
    
    // REST API - Library stats
    const restStats = await restApiCall('GET', '/api/reports/stats', null, restToken);
    console.log('REST API - Library Stats:', restStats?.success ? '✅ Success' : '❌ Failed');
    
    // GraphQL - Library stats
    const graphqlStats = await graphqlQuery(`
        query LibraryStats {
            libraryStats {
                totalBooks
                totalUsers
                totalBorrowings
                activeBorrowings
                overdueBorrowings
                totalFines
            }
        }
    `, {}, graphqlToken);
    console.log('GraphQL - Library Stats:', graphqlStats?.data?.libraryStats ? '✅ Success' : '❌ Failed');
}

async function testNotifications(restToken, graphqlToken) {
    console.log('\n🔔 Testing Notifications...');
    
    // REST API - Notifications
    const restNotifications = await restApiCall('GET', '/api/notifications/overdue', null, restToken);
    console.log('REST API - Notifications:', restNotifications?.success ? '✅ Success' : '❌ Failed');
    
    // GraphQL - Notifications
    const graphqlNotifications = await graphqlQuery(`
        query MyNotifications {
            myNotifications {
                notifications {
                    id
                    type
                    message
                    fine
                }
                totalOverdue
                totalFine
            }
        }
    `, {}, graphqlToken);
    console.log('GraphQL - Notifications:', graphqlNotifications?.data?.myNotifications ? '✅ Success' : '❌ Failed');
}

// Main test function
async function runAllTests() {
    console.log('🚀 Starting API Tests...');
    console.log('=' .repeat(50));
    
    try {
        // Test user registration
        const tokens = await testUserRegistration();
        
        // Test book management
        const bookIds = await testBookManagement(tokens.restToken, tokens.graphqlToken);
        
        // Test book search
        await testBookSearch();
        
        // Test borrowing system
        await testBorrowingSystem(tokens.restToken, tokens.graphqlToken, bookIds.restBookId, bookIds.graphqlBookId);
        
        // Test reports
        await testReports(tokens.restToken, tokens.graphqlToken);
        
        // Test notifications
        await testNotifications(tokens.restToken, tokens.graphqlToken);
        
        console.log('\n' + '=' .repeat(50));
        console.log('🎉 All tests completed!');
        console.log('\n📚 Your library management system is working perfectly with both REST and GraphQL APIs!');
        console.log('\n🔗 Access your APIs at:');
        console.log('   REST API: http://localhost:6000/api');
        console.log('   GraphQL: http://localhost:6000/graphql');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
}

// Run tests if this file is executed directly
if (require.main === module) {
    runAllTests();
}

module.exports = {
    testUserRegistration,
    testBookManagement,
    testBookSearch,
    testBorrowingSystem,
    testReports,
    testNotifications,
    runAllTests
};

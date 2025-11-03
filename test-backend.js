// Test script to verify backend is working
const http = require('http');

console.log('Testing Backend Connection...\n');

const testEndpoint = (path, method = 'GET', body = null, headers = {}) => {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: method,
            headers: {
                'Content-Type': 'application/json',
                ...headers
            }
        };

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => {
                data += chunk;
            });
            res.on('end', () => {
                try {
                    const parsed = data ? JSON.parse(data) : {};
                    resolve({ status: res.statusCode, data: parsed, raw: data });
                } catch (e) {
                    resolve({ status: res.statusCode, data: data, raw: data });
                }
            });
        });

        req.on('error', (error) => {
            reject(error);
        });

        if (body) {
            req.write(JSON.stringify(body));
        }

        req.end();
    });
};

async function runTests() {
    console.log('1. Testing root endpoint (GET /)...');
    try {
        const result = await testEndpoint('/');
        if (result.status === 200) {
            console.log('   ✓ Root endpoint working');
            console.log('   Response:', result.raw);
        } else {
            console.log('   ✗ Root endpoint failed:', result.status);
        }
    } catch (error) {
        console.log('   ✗ Cannot connect to server:', error.message);
        console.log('   → Make sure the backend server is running!');
        console.log('   → Run: cd quiz-galaxy-backend && npm start\n');
        process.exit(1);
    }

    console.log('\n2. Testing leaderboard endpoint (GET /api/scores/leaderboard)...');
    try {
        const result = await testEndpoint('/api/scores/leaderboard');
        if (result.status === 200) {
            console.log('   ✓ Leaderboard endpoint working');
            console.log('   Response:', JSON.stringify(result.data, null, 2));
        } else {
            console.log('   ✗ Leaderboard endpoint failed:', result.status);
            console.log('   Response:', result.raw);
        }
    } catch (error) {
        console.log('   ✗ Error:', error.message);
    }

    console.log('\n3. Testing login endpoint (POST /api/auth/login)...');
    try {
        const result = await testEndpoint('/api/auth/login', 'POST', {
            username: 'testuser',
            password: 'testpass'
        });
        console.log('   Status:', result.status);
        if (result.status === 400 || result.status === 401) {
            console.log('   ✓ Login endpoint working (returned expected error for invalid credentials)');
        } else if (result.status === 200) {
            console.log('   ✓ Login successful!');
        } else {
            console.log('   Response:', result.raw);
        }
    } catch (error) {
        console.log('   ✗ Error:', error.message);
    }

    console.log('\n4. Testing protected endpoint without token (POST /api/scores)...');
    try {
        const result = await testEndpoint('/api/scores', 'POST', {
            username: 'test',
            score: 100,
            category: 'Science',
            difficulty: 'easy'
        });
        if (result.status === 401) {
            console.log('   ✓ Authentication middleware working (correctly rejected request)');
        } else {
            console.log('   ⚠ Unexpected response:', result.status);
            console.log('   Response:', result.raw);
        }
    } catch (error) {
        console.log('   ✗ Error:', error.message);
    }

    console.log('\n✅ Backend test completed!\n');
    console.log('Note: If endpoints return 500 errors, check:');
    console.log('  - MongoDB is running (mongodb://localhost:27017)');
    console.log('  - .env file exists with JWT_SECRET');
    console.log('  - All npm packages are installed (npm install)');
}

runTests().catch(console.error);

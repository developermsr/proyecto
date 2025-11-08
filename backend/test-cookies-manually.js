// Test cookies manually from the successful login

async function testCookiesManually() {
  try {
    console.log('🍪 Testing cookies manually from successful login...');

    // These are the exact cookies from the successful login
    const cookies = 'lng=en; Path=/; Expires=Sun, 08 Nov 2026 10:26:45 GMT; SameSite=Strict, payload-token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5MGYxOGFhMjAyZGE2Mjk0Y2I0Mzk5ZCIsImNvbGxlY3Rpb24iOiJ1c2VycyIsImVtYWlsIjoiYWRtaW5AbnVldm8uY29tIiwiaWF0IjoxNzYyNTk3NjA1LCJleHAiOjE3NjI2MDQ4MDV9.-ELfmBZHJjMRc_6IujRW0Q1AlRFba1qgHWJDZCORh5k; Path=/; Expires=Sat, 08 Nov 2025 12:26:45 GMT; HttpOnly; SameSite=Lax';

    console.log('\n📤 Testing /me endpoint with cookies...');

    const meResponse = await fetch('http://localhost:3002/api/users/me', {
      headers: {
        'Cookie': cookies,
      },
    });

    console.log('\n📤 /me Status:', meResponse.status);

    if (meResponse.ok) {
      const meData = await meResponse.json();
      console.log('✅ /me Success!');
      console.log('📊 /me Response:', JSON.stringify(meData, null, 2));
    } else {
      const errorText = await meResponse.text();
      console.log('❌ /me Error:', errorText);
    }

  } catch (error) {
    console.error('❌ Test Error:', error.message);
  }
}

testCookiesManually();
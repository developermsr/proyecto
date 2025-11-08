// Test the new login directly

async function testNewLogin() {
  try {
    console.log('🔍 Testing login with admin@nuevo.com...');

    // Step 1: Test login
    const loginResponse = await fetch('http://localhost:3002/api/users/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'admin@nuevo.com',
        password: 'admin123456',
      }),
    });

    console.log('\n📤 Login Status:', loginResponse.status);

    if (!loginResponse.ok) {
      const errorText = await loginResponse.text();
      console.log('❌ Login Error:', errorText);
      return;
    }

    const loginData = await loginResponse.json();
    console.log('✅ Login Success!');
    console.log('📊 Login Response:', JSON.stringify(loginData, null, 2));

    // Step 2: Extract cookies and test /me endpoint
    const cookies = loginResponse.headers.get('set-cookie');
    console.log('\n🍪 Cookies received:', cookies);

    // Step 3: Test /me endpoint with cookies
    const meResponse = await fetch('http://localhost:3002/api/users/me', {
      headers: {
        'Cookie': cookies || '',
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

testNewLogin();
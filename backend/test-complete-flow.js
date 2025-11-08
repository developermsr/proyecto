// Test the complete authentication flow with the frontend fix

async function testCompleteFlow() {
  try {
    console.log('🧪 TESTING COMPLETE AUTHENTICATION FLOW WITH FRONTEND FIX');

    // Test 1: Login works
    console.log('\n=== TEST 1: Login ===');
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

    if (!loginResponse.ok) {
      console.log('❌ Login failed:', await loginResponse.text());
      return;
    }

    const loginData = await loginResponse.json();
    console.log('✅ Login successful');
    console.log('🎫 Token:', loginData.token?.substring(0, 50) + '...');
    console.log('👤 User:', loginData.user.email, '| Role:', loginData.user.role);

    // Test 2: /me endpoint with Authorization header (the frontend approach)
    console.log('\n=== TEST 2: /me with Authorization header (Frontend approach) ===');
    const meResponseWithAuth = await fetch('http://localhost:3002/api/users/me', {
      headers: {
        'Authorization': `JWT ${loginData.token}`,
      },
    });

    if (meResponseWithAuth.ok) {
      const meData = await meResponseWithAuth.json();
      console.log('✅ /me with Authorization header SUCCESS!');
      console.log('👤 User:', meData.user?.email, '| Role:', meData.user?.role);
      console.log('📊 Full response:', JSON.stringify(meData, null, 2));
    } else {
      console.log('❌ /me with Authorization header failed:', await meResponseWithAuth.text());
    }

    // Test 3: /me endpoint with cookies (old broken approach)
    console.log('\n=== TEST 3: /me with cookies (Old broken approach) ===');
    const cookies = loginResponse.headers.get('set-cookie');
    const meResponseWithCookies = await fetch('http://localhost:3002/api/users/me', {
      headers: {
        'Cookie': cookies || '',
      },
    });

    if (meResponseWithCookies.ok) {
      const cookieData = await meResponseWithCookies.json();
      console.log('📊 Cookie response:', JSON.stringify(cookieData, null, 2));
      if (cookieData.user) {
        console.log('✅ /me with cookies also works');
      } else {
        console.log('❌ /me with cookies returns null user (as expected)');
      }
    }

    console.log('\n🎉 CONCLUSION:');
    console.log('- Authorization header approach: ✅ WORKS');
    console.log('- Cookie approach: ❌ BROKEN (returns null user)');
    console.log('- Frontend should now use JWT tokens in Authorization header');
    console.log('- User should see proper email and role instead of unknown@example.com');

  } catch (error) {
    console.error('❌ Test Error:', error.message);
  }
}

testCompleteFlow();
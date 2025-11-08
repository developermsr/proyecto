// Debug the /me endpoint issue more deeply

async function debugMeEndpoint() {
  try {
    console.log('🔍 DEBUGGING /me endpoint in detail...');

    // Step 1: Test login to get fresh token
    console.log('\n=== STEP 1: Fresh Login ===');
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
    console.log('🎫 Token:', loginData.token);

    // Step 2: Test with Authorization header instead of cookies
    console.log('\n=== STEP 2: Testing /me with Authorization header ===');
    const meResponseWithAuth = await fetch('http://localhost:3002/api/users/me', {
      headers: {
        'Authorization': `JWT ${loginData.token}`,
      },
    });

    console.log('📤 /me with Authorization header status:', meResponseWithAuth.status);
    const authResult = await meResponseWithAuth.json();
    console.log('📊 Response with Authorization:', JSON.stringify(authResult, null, 2));

    // Step 3: Test with cookies
    console.log('\n=== STEP 3: Testing /me with cookies ===');
    const cookies = loginResponse.headers.get('set-cookie');
    console.log('🍪 Cookies:', cookies);

    const meResponseWithCookies = await fetch('http://localhost:3002/api/users/me', {
      headers: {
        'Cookie': cookies || '',
      },
    });

    console.log('📤 /me with cookies status:', meResponseWithCookies.status);
    const cookieResult = await meResponseWithCookies.json();
    console.log('📊 Response with cookies:', JSON.stringify(cookieResult, null, 2));

    // Step 4: Test with both
    console.log('\n=== STEP 4: Testing /me with both Authorization and cookies ===');
    const meResponseWithBoth = await fetch('http://localhost:3002/api/users/me', {
      headers: {
        'Authorization': `JWT ${loginData.token}`,
        'Cookie': cookies || '',
      },
    });

    console.log('📤 /me with both status:', meResponseWithBoth.status);
    const bothResult = await meResponseWithBoth.json();
    console.log('📊 Response with both:', JSON.stringify(bothResult, null, 2));

    // Step 5: Verify the token content
    console.log('\n=== STEP 5: Token Analysis ===');
    try {
      const tokenParts = loginData.token.split('.');
      const header = JSON.parse(atob(tokenParts[0]));
      const payload = JSON.parse(atob(tokenParts[1]));

      console.log('📋 Token Header:', header);
      console.log('📋 Token Payload:', payload);
      console.log('⏰ Token expires at:', new Date(payload.exp * 1000));
      console.log('⏰ Current time:', new Date());
      console.log('✅ Token valid:', payload.exp > Date.now() / 1000);
    } catch (tokenError) {
      console.log('❌ Token parsing error:', tokenError.message);
    }

  } catch (error) {
    console.error('❌ Debug Error:', error.message);
  }
}

debugMeEndpoint();
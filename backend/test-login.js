// Test login functionality

async function testLogin() {
  try {
    console.log('Testing login with ejemplo@gmail.com');

    // Test login with known credentials
    const response = await fetch('http://localhost:3002/api/users/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'test123456',
      }),
    });

    console.log('\n=== Login Response Status ===');
    console.log('Status:', response.status);
    console.log('Status Text:', response.statusText);
    console.log('Headers:', Object.fromEntries(response.headers.entries()));

    if (response.ok) {
      const data = await response.json();
      console.log('\n=== Login Response Data ===');
      console.log(JSON.stringify(data, null, 2));

      // Now test the /me endpoint with the cookies
      console.log('\n=== Testing /me endpoint ===');
      const cookies = response.headers.get('set-cookie');
      console.log('Cookies received:', cookies);

      const meResponse = await fetch('http://localhost:3002/api/users/me', {
        headers: {
          'Cookie': cookies || '',
        },
      });

      if (meResponse.ok) {
        const meData = await meResponse.json();
        console.log('\n=== /me Response Data ===');
        console.log(JSON.stringify(meData, null, 2));
      } else {
        console.log('\n=== /me Failed ===');
        console.log('Status:', meResponse.status);
        const errorText = await meResponse.text();
        console.log('Error:', errorText);
      }
    } else {
      console.log('\n=== Login Failed ===');
      const errorText = await response.text();
      console.log('Error:', errorText);
    }

  } catch (error) {
    console.error('Error testing login:', error.message);
  }
}

testLogin();
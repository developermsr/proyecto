// Using Node.js built-in fetch (Node 18+)

async function testAPI() {
  try {
    console.log('Testing Payload API at http://localhost:3002');

    // Test the users endpoint
    const response = await fetch('http://localhost:3002/api/users/me', {
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    console.log('\n=== API Response Status ===');
    console.log('Status:', response.status);
    console.log('Status Text:', response.statusText);
    console.log('Headers:', Object.fromEntries(response.headers.entries()));

    if (response.ok) {
      const data = await response.json();
      console.log('\n=== API Response Data ===');
      console.log(JSON.stringify(data, null, 2));
    } else {
      console.log('\n=== API Response Error ===');
      const errorText = await response.text();
      console.log('Error:', errorText);
    }

  } catch (error) {
    console.error('Error testing API:', error.message);
  }
}

testAPI();
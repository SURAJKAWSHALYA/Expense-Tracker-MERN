async function testAPI() {
  try {
    let token = '';
    let res = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'sample@gmail.com', password: 'password123' })
    });
    
    let data = await res.json();
    if (res.ok) {
      token = data.token;
    } else {
      console.log('Login failed, trying to register...');
      res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Test', email: 'sample@gmail.com', password: 'password123' })
      });
      data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Register failed');
      token = data.token;
    }
    
    console.log('Token acquired.');
    
    const config = { headers: { Authorization: `Bearer ${token}` } };
    
    const [summaryRes, categoryRes, monthlyRes] = await Promise.all([
      fetch('http://localhost:5000/api/analytics/summary', config).then(r => r.json()),
      fetch('http://localhost:5000/api/analytics/categories', config).then(r => r.json()),
      fetch('http://localhost:5000/api/analytics/monthly', config).then(r => r.json())
    ]);
    
    console.log('Summary:', summaryRes);
    console.log('Category:', categoryRes);
    console.log('Monthly:', monthlyRes);
    
  } catch (err) {
    console.error('Error:', err.message);
  }
}

testAPI();

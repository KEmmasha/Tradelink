const http = require('http');

http.get('http://localhost:5000/api/tradespeople?search=Carpenter&location=Kumba', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => console.log('Response:', data));
}).on('error', err => console.log('Error:', err.message));

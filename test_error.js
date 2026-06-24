const http = require('http');

const data = JSON.stringify({
  "ownerId": "user123",
  "type": "barter",
  "title": "I know digital marketing, want to learn coding",
  "description": "Offering my marketing skills in exchange for React basics.",
  "skillOffered": {
    "skillName": "Digital Marketing",
    "yearsOfExperience": 3,
    "proficiencyLevel": "advanced"
  },
  "skillWanted": {
    "skillName": "Coding"
  }
});

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/listings',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, res => {
  let responseData = '';
  res.on('data', chunk => {
    responseData += chunk;
  });
  res.on('end', () => {
    console.log("RESPONSE:", responseData);
  });
});

req.on('error', error => {
  console.error(error);
});

req.write(data);
req.end();

// ultra-light "test" so the pipeline can run without extra libs
const http = require('http');

const options = {
  hostname: 'localhost',
  port: process.env.PORT || 3000,
  path: '/healthz',
  method: 'GET'
};

const server = require('child_process').spawn('node', ['src/server.js'], { env: process.env });

function requestHealth(cb) {
  const req = http.request(options, res => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => cb(null, res.statusCode, data));
  });
  req.on('error', cb);
  req.end();
}

setTimeout(() => {
  requestHealth((err, code, body) => {
    if (err) {
      console.error(err);
      process.exit(1);
    }
    // Expect 200 and json with status ok
    if (code !== 200 || !String(body).includes('"status":"ok"')) {
      console.error('Health check failed', code, body);
      process.exit(1);
    }
    console.log('Health check passed');
    server.kill();
    process.exit(0);
  });
}, 800);

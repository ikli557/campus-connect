const http = require('http')
const fs = require('fs')
const path = require('path')

const mime = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json'
}

const server = http.createServer((req, res) => {
  let filePath = path.join(__dirname, req.url === '/' ? 'index.html' : req.url)
  if (!fs.existsSync(filePath)) filePath = path.join(__dirname, 'index.html')
  const ext = path.extname(filePath)
  const type = mime[ext] || 'text/plain'
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(500)
      res.end('Server error')
      return
    }
    res.writeHead(200, { 'Content-Type': type })
    res.end(data)
  })
})

const PORT = process.env.PORT || 5173
server.listen(PORT, () => {
  console.log(`Web server running at http://localhost:${PORT}/`)
})

const path = require('path');
const jsonServer = require('json-server');

const server = jsonServer.create();
const router = jsonServer.router(path.join(__dirname, '..', 'db', 'db.json'));

server.use(jsonServer.defaults());
server.use(router);

const port = Number(process.env.PORT) || 3000;
server.listen(port, '0.0.0.0', () => {
  console.log(`JSON Server listening on port ${port}`);
});
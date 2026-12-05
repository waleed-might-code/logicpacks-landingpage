import http from 'node:http';
import { addNote, listNotes, finishNote } from './notes.js';

const send = (res, code, body) => {
  res.writeHead(code, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
};

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/notes') return send(res, 200, listNotes());
  if (req.method === 'POST' && req.url === '/notes') {
    let raw = '';
    for await (const chunk of req) raw += chunk;
    try {
      return send(res, 201, addNote(JSON.parse(raw || '{}').text));
    } catch (e) {
      return send(res, 400, { error: e.message });
    }
  }
  const m = req.url.match(/^\/notes\/(\d+)\/done$/);
  if (req.method === 'POST' && m) {
    const note = finishNote(Number(m[1]));
    return note ? send(res, 200, note) : send(res, 404, { error: 'not found' });
  }
  send(res, 404, { error: 'not found' });
});

server.listen(process.env.PORT || 3000, () => console.log('notes-api on :' + (process.env.PORT || 3000)));

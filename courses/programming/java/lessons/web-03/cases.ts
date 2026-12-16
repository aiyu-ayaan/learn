// Results from real runs with javac 21.0.13.1.
import type { Case } from '../../../Cases.svelte';

export const cases: Case[] = [
  {
    name: '201 Created',
    code: 'POST /items\nbody: "pen"',
    mark: ['POST /items'],
    title: 'Valid creation',
    result: '201 {"id":1,"name":"pen"}',
    say: 'A valid POST creates the resource, assigns an id, and returns 201 Created.',
  },
  {
    name: '400 Blank',
    code: 'POST /items\nbody: "   "',
    mark: ['"   "'],
    title: 'Validation failure',
    result: '400 {"error":"name is required"}',
    say: 'A blank name fails validation before touching the store. The client gets 400 Bad Request with a reason.',
  },
  {
    name: '200 Found',
    code: 'GET /items/1',
    mark: ['GET /items/1'],
    title: 'Existing item',
    result: '200 {"id":1,"name":"pen"}',
    say: 'When the id exists in the map, GET returns 200 OK with the JSON representation.',
  },
  {
    name: '404 Missing',
    code: 'GET /items/99',
    mark: ['99'],
    title: 'Unknown id',
    result: '404 {"error":"not found"}',
    say: '99 is a valid integer, but no item has that id. Return 404 Not Found, not 200 with null.',
  },
  {
    name: '400 Bad id',
    code: 'GET /items/abc',
    mark: ['abc'],
    title: 'Unparseable path segment',
    result: '400 {"error":"id must be a number"}',
    say: 'Catch NumberFormatException and return 400 Bad Request instead of letting the exception crash the handler.',
  },
  {
    name: '405 Method',
    code: 'DELETE /items',
    mark: ['DELETE'],
    title: 'Unsupported method on a known path',
    result: '405 {"error":"method not allowed"}',
    say: 'The path /items exists, but only POST is supported there, so the server answers 405 Method Not Allowed.',
  },
];

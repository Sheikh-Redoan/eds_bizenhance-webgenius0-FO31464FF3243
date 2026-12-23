import assert from 'node:assert/strict';
import test from 'node:test';
import { configureStore } from '@reduxjs/toolkit';
import { createServer } from 'vite';

test('Study Chambers requests use the authenticated API contracts', async (t) => {
  const vite = await createServer({ configFile: false, envFile: false, optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false } });
  t.after(() => vite.close());
  const { communityApi: api } = await vite.ssrLoadModule('/src/redux/api/communityApi.js');
  const store = configureStore({
    reducer: { auth: () => ({ token: 'test-token' }), [api.reducerPath]: api.reducer },
    middleware: (defaults) => defaults().concat(api.middleware),
  });
  t.after(() => store.dispatch(api.util.resetApiState()));
  const chamber = { id: 41, join_status: 'host', language: { id: 3, name: 'Spanish' } };
  const page = { current_page: 2, last_page: 3, data: [chamber] };
  const mine = { created_chambers: [chamber], joined_chambers: [] };
  const request = { id: 97, study_chamber_id: 41, status: 'pending' };
  const body = { title: 'Session', topic: 'Song', description: 'Practice', language_id: 3, session_date_time: '2026-12-25 18:00:00', external_class_link: null, status: 'published' };
  let reply;
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ data: reply }));
  for (const [endpoint, arg, method, path, payload, data] of [
    ['getCourses', 2, 'GET', '/study-chambers?page=2', null, page],
    ['getMyCourses', undefined, 'GET', '/my-study-chambers', null, mine],
    ['getCourse', '41', 'GET', '/study-chambers/41', null, chamber],
    ['createCourse', body, 'POST', '/study-chambers/create', body, chamber],
    ['updateCourse', { id: 41, body }, 'POST', '/study-chambers/update/41', body, chamber],
    ['requestToJoinCourse', 41, 'POST', '/study-chambers/join/41', null, request],
    ['getCourseRequests', 41, 'GET', '/study-chambers/41/requests?status=pending', null, [request]],
    ['approveCourseRequest', 97, 'POST', '/study-chambers/request-status/97', { status: 'approved' }, { ...request, status: 'approved' }],
    ['deleteCourse', 41, 'POST', '/study-chambers/delete/41', null, []],
  ]) {
    reply = data;
    const result = await store.dispatch(api.endpoints[endpoint].initiate(arg, { subscribe: false })).unwrap();
    const [sent] = fetch.mock.calls.at(-1).arguments;
    const url = new URL(sent.url);
    assert.equal(url.pathname + url.search, `/api${path}`, endpoint);
    assert.equal(sent.method, method);
    assert.equal(sent.headers.get('Authorization'), 'Bearer test-token');
    assert.deepEqual(sent.body ? await sent.json() : null, payload);
    if (method === 'GET' || endpoint === 'createCourse') assert.deepEqual(result, data);
  }
});

import { proxy } from './_proxy.js';
export const onRequest = ({ request }) => proxy('/v1/leaderboard', request);

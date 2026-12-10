import { record } from '../../_ev.js';
export const onRequest = ({ request, env }) => record(request, env);

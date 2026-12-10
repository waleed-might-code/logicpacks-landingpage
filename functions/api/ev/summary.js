import { summary } from '../../_ev.js';
export const onRequest = ({ request, env }) => summary(request, env);

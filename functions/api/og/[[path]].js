import { ogRoute } from '../../_og.js';

export const onRequestGet = ({ request, env }) => ogRoute(request, env);

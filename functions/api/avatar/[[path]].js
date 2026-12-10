import { avatarRoute } from '../../_avatar.js';

export const onRequest = ({ request, env }) => avatarRoute(request, env);

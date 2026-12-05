// /badge/<owner>/<repo>.svg: live "Open in LogicPacks" badge (see functions/_badge.js).
import { badgeResponse } from '../../_badge.js';

export const onRequestGet = ({ params }) => badgeResponse(params.owner, params.repo);

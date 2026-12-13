import { toNodeHandler } from 'better-auth/node';
import { getAuth } from '../../../utils/auth';

export const config = { api: { bodyParser: false } };

export default (req, res) => toNodeHandler(getAuth())(req, res);

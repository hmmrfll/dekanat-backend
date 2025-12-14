import { Request, Response, NextFunction } from 'express';
import { JwtUtil, JwtPayload } from '../utils/jwt';
import Logger from '../logger/logger';

export interface AuthUser {
	userId: number;
	email: string;
	roleId: number;
}

declare module 'express-serve-static-core' {
	interface Request {
		user?: AuthUser;
	}
}

export default class JwtAuthMiddleware {
	private readonly logger: Logger;

	constructor(logger: Logger) {
		this.logger = logger;
	}

	authenticate() {
		return (req: Request, res: Response, next: NextFunction): Response | void => {
			try {
				const authHeader = req.headers['authorization'];

				if (!authHeader) {
					return res.status(401).json({ error: 'Authorization header is missing' });
				}

				const token = authHeader.replace('Bearer ', '');
				const payload = JwtUtil.verify(token);

				if (!payload) {
					return res.status(401).json({ error: 'Invalid or expired token' });
				}

				req.user = {
					userId: payload.userId,
					email: payload.email,
					roleId: payload.roleId,
				};

				next();
			} catch (error: unknown) {
				this.logger.error('JWT Auth middleware error', error);
				return res.status(401).json({ error: 'Authentication failed' });
			}
		};
	}

	requireRole(...roleNames: string[]) {
		// Mapping role names to IDs (from migration)
		const roleMap: { [key: string]: number } = {
			admin: 1,
			dean: 2,
			teacher: 3,
			student: 4,
		};

		const allowedRoleIds = roleNames.map((name) => roleMap[name]).filter((id) => id !== undefined);

		return (req: Request, res: Response, next: NextFunction): Response | void => {
			if (!req.user) {
				return res.status(401).json({ error: 'Authentication required' });
			}

			if (!allowedRoleIds.includes(req.user.roleId)) {
				return res.status(403).json({ error: 'Insufficient permissions' });
			}

			next();
		};
	}
}


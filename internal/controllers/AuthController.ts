import { Request, Response } from 'express';
import { Pool } from 'pg';
import { PasswordUtil } from '../shared/utils/password';
import { JwtUtil } from '../shared/utils/jwt';
import Logger from '../shared/logger/logger';

export default class AuthController {
	private readonly pool: Pool;
	private readonly logger: Logger;

	constructor(pool: Pool, logger: Logger) {
		this.pool = pool;
		this.logger = logger;
	}

	async login(req: Request, res: Response): Promise<Response> {
		const { email, password } = req.body;

		if (!email || !password) {
			return res.status(400).json({ error: 'Email and password are required' });
		}

		try {
			const result = await this.pool.query(
				`SELECT u.id, u.email, u.password, u."firstName", u."lastName", u."middleName",
						u."roleId", u."groupId", u."isActive", r.name as "roleName"
				 FROM users u
				 JOIN roles r ON u."roleId" = r.id
				 WHERE u.email = $1`,
				[email],
			);

			if (result.rows.length === 0) {
				return res.status(401).json({ error: 'Invalid email or password' });
			}

			const user = result.rows[0];

			if (!user.isActive) {
				return res.status(403).json({ error: 'Account is disabled' });
			}

			const passwordHash = PasswordUtil.hash(password);
			if (passwordHash !== user.password) {
				return res.status(401).json({ error: 'Invalid email or password' });
			}

			const token = JwtUtil.sign(
				{
					userId: user.id,
					email: user.email,
					roleId: user.roleId,
				},
				'7d',
			);

			return res.json({
				token,
				user: {
					id: user.id,
					email: user.email,
					firstName: user.firstName,
					lastName: user.lastName,
					middleName: user.middleName,
					roleId: user.roleId,
					roleName: user.roleName,
					groupId: user.groupId,
				},
			});
		} catch (error) {
			this.logger.error('Login error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async register(req: Request, res: Response): Promise<Response> {
		const { email, password, firstName, lastName, middleName, roleId, groupId } = req.body;

		if (!email || !password || !firstName || !lastName) {
			return res.status(400).json({ error: 'Missing required fields' });
		}

		try {
			// Check if user exists
			const existingUser = await this.pool.query('SELECT id FROM users WHERE email = $1', [email]);

			if (existingUser.rows.length > 0) {
				return res.status(409).json({ error: 'User with this email already exists' });
			}

			const passwordHash = PasswordUtil.hash(password);

			const result = await this.pool.query(
				`INSERT INTO users (email, password, "firstName", "lastName", "middleName", "roleId", "groupId", "isActive")
				 VALUES ($1, $2, $3, $4, $5, $6, $7, true)
				 RETURNING id, email, "firstName", "lastName", "middleName", "roleId", "groupId"`,
				[email, passwordHash, firstName, lastName, middleName || null, roleId || 4, groupId || null],
			);

			const user = result.rows[0];

			const token = JwtUtil.sign(
				{
					userId: user.id,
					email: user.email,
					roleId: user.roleId,
				},
				'7d',
			);

			return res.status(201).json({
				token,
				user,
			});
		} catch (error) {
			this.logger.error('Registration error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async getProfile(req: Request, res: Response): Promise<Response> {
		if (!req.user) {
			return res.status(401).json({ error: 'Not authenticated' });
		}

		try {
			const result = await this.pool.query(
				`SELECT u.id, u.email, u."firstName", u."lastName", u."middleName",
						u."roleId", u."groupId", u.phone, u."isActive",
						r.name as "roleName",
						g.name as "groupName"
				 FROM users u
				 JOIN roles r ON u."roleId" = r.id
				 LEFT JOIN groups g ON u."groupId" = g.id
				 WHERE u.id = $1`,
				[req.user.userId],
			);

			if (result.rows.length === 0) {
				return res.status(404).json({ error: 'User not found' });
			}

			const user = result.rows[0];
			delete user.password;

			return res.json({ user });
		} catch (error) {
			this.logger.error('Get profile error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}
}


import { Request, Response } from 'express';
import { Pool } from 'pg';
import { PasswordUtil } from '../shared/utils/password';
import Logger from '../shared/logger/logger';

export default class UsersController {
	private readonly pool: Pool;
	private readonly logger: Logger;

	constructor(pool: Pool, logger: Logger) {
		this.pool = pool;
		this.logger = logger;
	}

	async getAll(req: Request, res: Response): Promise<Response> {
		try {
			const { roleId, groupId, isActive } = req.query;

			let query = `
				SELECT u.id, u.email, u."firstName", u."lastName", u."middleName",
					   u."roleId", u."groupId", u.phone, u."isActive", u."createdAt",
					   r.name as "roleName", g.name as "groupName"
				FROM users u
				JOIN roles r ON u."roleId" = r.id
				LEFT JOIN groups g ON u."groupId" = g.id
				WHERE 1=1
			`;

			const params: any[] = [];
			let paramIndex = 1;

			if (roleId) {
				query += ` AND u."roleId" = $${paramIndex}`;
				params.push(roleId);
				paramIndex++;
			}

			if (groupId) {
				query += ` AND u."groupId" = $${paramIndex}`;
				params.push(groupId);
				paramIndex++;
			}

			if (isActive !== undefined) {
				query += ` AND u."isActive" = $${paramIndex}`;
				params.push(isActive === 'true');
				paramIndex++;
			}

			query += ' ORDER BY u."lastName", u."firstName"';

			const result = await this.pool.query(query, params);

			return res.json({ users: result.rows });
		} catch (error) {
			this.logger.error('Get all users error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async getById(req: Request, res: Response): Promise<Response> {
		const { id } = req.params;

		try {
			const result = await this.pool.query(
				`SELECT u.id, u.email, u."firstName", u."lastName", u."middleName",
						u."roleId", u."groupId", u.phone, u."isActive", u."createdAt",
						r.name as "roleName", g.name as "groupName"
				 FROM users u
				 JOIN roles r ON u."roleId" = r.id
				 LEFT JOIN groups g ON u."groupId" = g.id
				 WHERE u.id = $1`,
				[id],
			);

			if (result.rows.length === 0) {
				return res.status(404).json({ error: 'User not found' });
			}

			return res.json({ user: result.rows[0] });
		} catch (error) {
			this.logger.error('Get user by id error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async create(req: Request, res: Response): Promise<Response> {
		const { email, password, firstName, lastName, middleName, roleId, groupId, phone } = req.body;

		if (!email || !firstName || !lastName || !roleId) {
			return res.status(400).json({ error: 'Missing required fields' });
		}

		try {
			const existingUser = await this.pool.query('SELECT id FROM users WHERE email = $1', [email]);

			if (existingUser.rows.length > 0) {
				return res.status(409).json({ error: 'User with this email already exists' });
			}

			const generatedPassword = password || PasswordUtil.generate();
			const passwordHash = PasswordUtil.hash(generatedPassword);

			const result = await this.pool.query(
				`INSERT INTO users (email, password, "firstName", "lastName", "middleName", "roleId", "groupId", phone, "isActive")
				 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true)
				 RETURNING id, email, "firstName", "lastName", "middleName", "roleId", "groupId", phone, "isActive", "createdAt"`,
				[email, passwordHash, firstName, lastName, middleName || null, roleId, groupId || null, phone || null],
			);

			return res.status(201).json({
				user: result.rows[0],
				temporaryPassword: password ? undefined : generatedPassword,
			});
		} catch (error) {
			this.logger.error('Create user error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async update(req: Request, res: Response): Promise<Response> {
		const { id } = req.params;
		const { email, firstName, lastName, middleName, roleId, groupId, phone, isActive } = req.body;

		try {
			const fields: string[] = [];
			const params: any[] = [];
			let paramIndex = 1;

			if (email) {
				fields.push(`email = $${paramIndex}`);
				params.push(email);
				paramIndex++;
			}

			if (firstName) {
				fields.push(`"firstName" = $${paramIndex}`);
				params.push(firstName);
				paramIndex++;
			}

			if (lastName) {
				fields.push(`"lastName" = $${paramIndex}`);
				params.push(lastName);
				paramIndex++;
			}

			if (middleName !== undefined) {
				fields.push(`"middleName" = $${paramIndex}`);
				params.push(middleName);
				paramIndex++;
			}

			if (roleId) {
				fields.push(`"roleId" = $${paramIndex}`);
				params.push(roleId);
				paramIndex++;
			}

			if (groupId !== undefined) {
				fields.push(`"groupId" = $${paramIndex}`);
				params.push(groupId);
				paramIndex++;
			}

			if (phone !== undefined) {
				fields.push(`phone = $${paramIndex}`);
				params.push(phone);
				paramIndex++;
			}

			if (isActive !== undefined) {
				fields.push(`"isActive" = $${paramIndex}`);
				params.push(isActive);
				paramIndex++;
			}

			if (fields.length === 0) {
				return res.status(400).json({ error: 'No fields to update' });
			}

			fields.push(`"updatedAt" = CURRENT_TIMESTAMP`);
			params.push(id);

			const query = `UPDATE users SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`;

			const result = await this.pool.query(query, params);

			if (result.rows.length === 0) {
				return res.status(404).json({ error: 'User not found' });
			}

			return res.json({ user: result.rows[0] });
		} catch (error) {
			this.logger.error('Update user error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async delete(req: Request, res: Response): Promise<Response> {
		const { id } = req.params;

		try {
			const result = await this.pool.query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);

			if (result.rows.length === 0) {
				return res.status(404).json({ error: 'User not found' });
			}

			return res.json({ message: 'User deleted successfully' });
		} catch (error) {
			this.logger.error('Delete user error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}
}


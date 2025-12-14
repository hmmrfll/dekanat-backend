import { Request, Response } from 'express';
import { Pool } from 'pg';
import Logger from '../shared/logger/logger';

export default class GroupsController {
	private readonly pool: Pool;
	private readonly logger: Logger;

	constructor(pool: Pool, logger: Logger) {
		this.pool = pool;
		this.logger = logger;
	}

	async getAll(req: Request, res: Response): Promise<Response> {
		try {
			const { facultyId, specialtyId, isActive } = req.query;

			let query = `
				SELECT g.*, f.name as "facultyName", s.name as "specialtyName", s.code as "specialtyCode"
				FROM groups g
				LEFT JOIN faculties f ON g."facultyId" = f.id
				LEFT JOIN specialties s ON g."specialtyId" = s.id
				WHERE 1=1
			`;

			const params: any[] = [];
			let paramIndex = 1;

			if (facultyId) {
				query += ` AND g."facultyId" = $${paramIndex}`;
				params.push(facultyId);
				paramIndex++;
			}

			if (specialtyId) {
				query += ` AND g."specialtyId" = $${paramIndex}`;
				params.push(specialtyId);
				paramIndex++;
			}

			if (isActive !== undefined) {
				query += ` AND g."isActive" = $${paramIndex}`;
				params.push(isActive === 'true');
				paramIndex++;
			}

			query += ' ORDER BY g.name';

			const result = await this.pool.query(query, params);

			return res.json({ groups: result.rows });
		} catch (error) {
			this.logger.error('Get all groups error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async getById(req: Request, res: Response): Promise<Response> {
		const { id } = req.params;

		try {
			const result = await this.pool.query(
				`SELECT g.*, f.name as "facultyName", s.name as "specialtyName", s.code as "specialtyCode"
				 FROM groups g
				 LEFT JOIN faculties f ON g."facultyId" = f.id
				 LEFT JOIN specialties s ON g."specialtyId" = s.id
				 WHERE g.id = $1`,
				[id],
			);

			if (result.rows.length === 0) {
				return res.status(404).json({ error: 'Group not found' });
			}

			return res.json({ group: result.rows[0] });
		} catch (error) {
			this.logger.error('Get group by id error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async getStudents(req: Request, res: Response): Promise<Response> {
		const { id } = req.params;

		try {
			const result = await this.pool.query(
				`SELECT u.id, u.email, u."firstName", u."lastName", u."middleName", u.phone
				 FROM users u
				 WHERE u."groupId" = $1 AND u."roleId" = 4
				 ORDER BY u."lastName", u."firstName"`,
				[id],
			);

			return res.json({ students: result.rows });
		} catch (error) {
			this.logger.error('Get group students error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async create(req: Request, res: Response): Promise<Response> {
		const { name, year, facultyId, specialtyId, curatorId } = req.body;

		if (!name || !year) {
			return res.status(400).json({ error: 'Name and year are required' });
		}

		try {
			const result = await this.pool.query(
				`INSERT INTO groups (name, year, "facultyId", "specialtyId", "curatorId", "isActive")
				 VALUES ($1, $2, $3, $4, $5, true)
				 RETURNING *`,
				[name, year, facultyId || null, specialtyId || null, curatorId || null],
			);

			return res.status(201).json({ group: result.rows[0] });
		} catch (error) {
			this.logger.error('Create group error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async update(req: Request, res: Response): Promise<Response> {
		const { id } = req.params;
		const { name, year, facultyId, specialtyId, curatorId, isActive } = req.body;

		try {
			const fields: string[] = [];
			const params: any[] = [];
			let paramIndex = 1;

			if (name) {
				fields.push(`name = $${paramIndex}`);
				params.push(name);
				paramIndex++;
			}

			if (year) {
				fields.push(`year = $${paramIndex}`);
				params.push(year);
				paramIndex++;
			}

			if (facultyId !== undefined) {
				fields.push(`"facultyId" = $${paramIndex}`);
				params.push(facultyId);
				paramIndex++;
			}

			if (specialtyId !== undefined) {
				fields.push(`"specialtyId" = $${paramIndex}`);
				params.push(specialtyId);
				paramIndex++;
			}

			if (curatorId !== undefined) {
				fields.push(`"curatorId" = $${paramIndex}`);
				params.push(curatorId);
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

			const query = `UPDATE groups SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`;

			const result = await this.pool.query(query, params);

			if (result.rows.length === 0) {
				return res.status(404).json({ error: 'Group not found' });
			}

			return res.json({ group: result.rows[0] });
		} catch (error) {
			this.logger.error('Update group error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async delete(req: Request, res: Response): Promise<Response> {
		const { id } = req.params;

		try {
			const result = await this.pool.query('DELETE FROM groups WHERE id = $1 RETURNING id', [id]);

			if (result.rows.length === 0) {
				return res.status(404).json({ error: 'Group not found' });
			}

			return res.json({ message: 'Group deleted successfully' });
		} catch (error) {
			this.logger.error('Delete group error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}
}


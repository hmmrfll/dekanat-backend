import { Request, Response } from 'express';
import { Pool } from 'pg';
import Logger from '../shared/logger/logger';

export default class FacultiesController {
	private readonly pool: Pool;
	private readonly logger: Logger;

	constructor(pool: Pool, logger: Logger) {
		this.pool = pool;
		this.logger = logger;
	}

	async getAll(req: Request, res: Response): Promise<Response> {
		try {
			const { isActive } = req.query;

			let query = 'SELECT * FROM faculties WHERE 1=1';
			const params: any[] = [];

			if (isActive !== undefined) {
				query += ' AND "isActive" = $1';
				params.push(isActive === 'true');
			}

			query += ' ORDER BY name';

			const result = await this.pool.query(query, params);

			return res.json({ faculties: result.rows });
		} catch (error) {
			this.logger.error('Get all faculties error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async getById(req: Request, res: Response): Promise<Response> {
		const { id } = req.params;

		try {
			const result = await this.pool.query('SELECT * FROM faculties WHERE id = $1', [id]);

			if (result.rows.length === 0) {
				return res.status(404).json({ error: 'Faculty not found' });
			}

			return res.json({ faculty: result.rows[0] });
		} catch (error) {
			this.logger.error('Get faculty by id error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async create(req: Request, res: Response): Promise<Response> {
		const { name, shortName, description } = req.body;

		if (!name) {
			return res.status(400).json({ error: 'Name is required' });
		}

		try {
			const result = await this.pool.query(
				`INSERT INTO faculties (name, "shortName", description, "isActive")
				 VALUES ($1, $2, $3, true)
				 RETURNING *`,
				[name, shortName || null, description || null],
			);

			return res.status(201).json({ faculty: result.rows[0] });
		} catch (error) {
			this.logger.error('Create faculty error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async update(req: Request, res: Response): Promise<Response> {
		const { id } = req.params;
		const { name, shortName, description, isActive } = req.body;

		try {
			const fields: string[] = [];
			const params: any[] = [];
			let paramIndex = 1;

			if (name) {
				fields.push(`name = $${paramIndex}`);
				params.push(name);
				paramIndex++;
			}

			if (shortName !== undefined) {
				fields.push(`"shortName" = $${paramIndex}`);
				params.push(shortName);
				paramIndex++;
			}

			if (description !== undefined) {
				fields.push(`description = $${paramIndex}`);
				params.push(description);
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

			const query = `UPDATE faculties SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`;

			const result = await this.pool.query(query, params);

			if (result.rows.length === 0) {
				return res.status(404).json({ error: 'Faculty not found' });
			}

			return res.json({ faculty: result.rows[0] });
		} catch (error) {
			this.logger.error('Update faculty error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async delete(req: Request, res: Response): Promise<Response> {
		const { id } = req.params;

		try {
			const result = await this.pool.query('DELETE FROM faculties WHERE id = $1 RETURNING id', [id]);

			if (result.rows.length === 0) {
				return res.status(404).json({ error: 'Faculty not found' });
			}

			return res.json({ message: 'Faculty deleted successfully' });
		} catch (error) {
			this.logger.error('Delete faculty error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}
}


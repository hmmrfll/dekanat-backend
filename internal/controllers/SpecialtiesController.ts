import { Request, Response } from 'express';
import { Pool } from 'pg';
import Logger from '../shared/logger/logger';

export default class SpecialtiesController {
	private readonly pool: Pool;
	private readonly logger: Logger;

	constructor(pool: Pool, logger: Logger) {
		this.pool = pool;
		this.logger = logger;
	}

	async getAll(req: Request, res: Response): Promise<Response> {
		try {
			const { facultyId, isActive } = req.query;

			let query = `
				SELECT s.*, f.name as "facultyName"
				FROM specialties s
				LEFT JOIN faculties f ON s."facultyId" = f.id
				WHERE 1=1
			`;

			const params: any[] = [];
			let paramIndex = 1;

			if (facultyId) {
				query += ` AND s."facultyId" = $${paramIndex}`;
				params.push(facultyId);
				paramIndex++;
			}

			if (isActive !== undefined) {
				query += ` AND s."isActive" = $${paramIndex}`;
				params.push(isActive === 'true');
				paramIndex++;
			}

			query += ' ORDER BY s.name';

			const result = await this.pool.query(query, params);

			return res.json({ specialties: result.rows });
		} catch (error) {
			this.logger.error('Get all specialties error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async getById(req: Request, res: Response): Promise<Response> {
		const { id } = req.params;

		try {
			const result = await this.pool.query(
				`SELECT s.*, f.name as "facultyName"
				 FROM specialties s
				 LEFT JOIN faculties f ON s."facultyId" = f.id
				 WHERE s.id = $1`,
				[id],
			);

			if (result.rows.length === 0) {
				return res.status(404).json({ error: 'Specialty not found' });
			}

			return res.json({ specialty: result.rows[0] });
		} catch (error) {
			this.logger.error('Get specialty by id error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async create(req: Request, res: Response): Promise<Response> {
		const { name, code, facultyId, description } = req.body;

		if (!name || !code || !facultyId) {
			return res.status(400).json({ error: 'Name, code and faculty ID are required' });
		}

		try {
			const result = await this.pool.query(
				`INSERT INTO specialties (name, code, "facultyId", description, "isActive")
				 VALUES ($1, $2, $3, $4, true)
				 RETURNING *`,
				[name, code, facultyId, description || null],
			);

			return res.status(201).json({ specialty: result.rows[0] });
		} catch (error) {
			this.logger.error('Create specialty error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async update(req: Request, res: Response): Promise<Response> {
		const { id } = req.params;
		const { name, code, facultyId, description, isActive } = req.body;

		try {
			const fields: string[] = [];
			const params: any[] = [];
			let paramIndex = 1;

			if (name) {
				fields.push(`name = $${paramIndex}`);
				params.push(name);
				paramIndex++;
			}

			if (code) {
				fields.push(`code = $${paramIndex}`);
				params.push(code);
				paramIndex++;
			}

			if (facultyId !== undefined) {
				fields.push(`"facultyId" = $${paramIndex}`);
				params.push(facultyId);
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

			const query = `UPDATE specialties SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`;

			const result = await this.pool.query(query, params);

			if (result.rows.length === 0) {
				return res.status(404).json({ error: 'Specialty not found' });
			}

			return res.json({ specialty: result.rows[0] });
		} catch (error) {
			this.logger.error('Update specialty error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async delete(req: Request, res: Response): Promise<Response> {
		const { id } = req.params;

		try {
			const result = await this.pool.query('DELETE FROM specialties WHERE id = $1 RETURNING id', [id]);

			if (result.rows.length === 0) {
				return res.status(404).json({ error: 'Specialty not found' });
			}

			return res.json({ message: 'Specialty deleted successfully' });
		} catch (error) {
			this.logger.error('Delete specialty error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}
}


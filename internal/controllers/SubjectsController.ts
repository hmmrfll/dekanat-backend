import { Request, Response } from 'express';
import { Pool } from 'pg';
import Logger from '../shared/logger/logger';

export default class SubjectsController {
	private readonly pool: Pool;
	private readonly logger: Logger;

	constructor(pool: Pool, logger: Logger) {
		this.pool = pool;
		this.logger = logger;
	}

	async getAll(req: Request, res: Response): Promise<Response> {
		try {
			const { semester, isActive } = req.query;

			let query = `
				SELECT s.*,
					   u."firstName" as "teacherFirstName",
					   u."lastName" as "teacherLastName",
					   u."middleName" as "teacherMiddleName",
					   (u."lastName" || ' ' || u."firstName" || COALESCE(' ' || u."middleName", '')) as "teacherName"
				FROM subjects s
				LEFT JOIN users u ON s."teacherId" = u.id
				WHERE 1=1
			`;
			const params: any[] = [];
			let paramIndex = 1;

			if (semester) {
				query += ` AND s.semester = $${paramIndex}`;
				params.push(semester);
				paramIndex++;
			}

			if (isActive !== undefined) {
				query += ` AND s."isActive" = $${paramIndex}`;
				params.push(isActive === 'true');
				paramIndex++;
			}

			query += ' ORDER BY s.semester, s.name';

			const result = await this.pool.query(query, params);

			return res.json({ subjects: result.rows });
		} catch (error) {
			this.logger.error('Get all subjects error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async getById(req: Request, res: Response): Promise<Response> {
		const { id } = req.params;

		try {
			const result = await this.pool.query('SELECT * FROM subjects WHERE id = $1', [id]);

			if (result.rows.length === 0) {
				return res.status(404).json({ error: 'Subject not found' });
			}

			return res.json({ subject: result.rows[0] });
		} catch (error) {
			this.logger.error('Get subject by id error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async create(req: Request, res: Response): Promise<Response> {
		const { name, description, teacherId, semester } = req.body;

		if (!name) {
			return res.status(400).json({ error: 'Name is required' });
		}

		try {
			const result = await this.pool.query(
				`INSERT INTO subjects (name, description, "teacherId", semester, credits, "isActive")
				 VALUES ($1, $2, $3, $4, 3, true)
				 RETURNING *`,
				[name, description || null, teacherId || null, semester || null],
			);

			return res.status(201).json({ subject: result.rows[0] });
		} catch (error) {
			this.logger.error('Create subject error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async update(req: Request, res: Response): Promise<Response> {
		const { id } = req.params;
		const { name, description, teacherId, semester, isActive } = req.body;

		try {
			const fields: string[] = [];
			const params: any[] = [];
			let paramIndex = 1;

			if (name) {
				fields.push(`name = $${paramIndex}`);
				params.push(name);
				paramIndex++;
			}

			if (description !== undefined) {
				fields.push(`description = $${paramIndex}`);
				params.push(description);
				paramIndex++;
			}

			if (teacherId !== undefined) {
				fields.push(`"teacherId" = $${paramIndex}`);
				params.push(teacherId);
				paramIndex++;
			}

			if (semester !== undefined) {
				fields.push(`semester = $${paramIndex}`);
				params.push(semester);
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

			const query = `UPDATE subjects SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`;

			const result = await this.pool.query(query, params);

			if (result.rows.length === 0) {
				return res.status(404).json({ error: 'Subject not found' });
			}

			return res.json({ subject: result.rows[0] });
		} catch (error) {
			this.logger.error('Update subject error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async delete(req: Request, res: Response): Promise<Response> {
		const { id } = req.params;

		try {
			const result = await this.pool.query('DELETE FROM subjects WHERE id = $1 RETURNING id', [id]);

			if (result.rows.length === 0) {
				return res.status(404).json({ error: 'Subject not found' });
			}

			return res.json({ message: 'Subject deleted successfully' });
		} catch (error) {
			this.logger.error('Delete subject error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async assignToGroup(req: Request, res: Response): Promise<Response> {
		const { subjectId, groupId, teacherId } = req.body;

		if (!subjectId || !groupId) {
			return res.status(400).json({ error: 'Subject ID and Group ID are required' });
		}

		try {
			const result = await this.pool.query(
				`INSERT INTO group_subjects ("groupId", "subjectId", "teacherId")
				 VALUES ($1, $2, $3)
				 ON CONFLICT ("groupId", "subjectId") DO UPDATE SET "teacherId" = $3
				 RETURNING *`,
				[groupId, subjectId, teacherId || null],
			);

			return res.status(201).json({ assignment: result.rows[0] });
		} catch (error) {
			this.logger.error('Assign subject to group error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async getGroupSubjects(req: Request, res: Response): Promise<Response> {
		const { groupId } = req.params;

		try {
			const result = await this.pool.query(
				`SELECT gs.*, s.name as "subjectName", s.credits, s.semester,
						u."firstName" as "teacherFirstName", u."lastName" as "teacherLastName"
				 FROM group_subjects gs
				 JOIN subjects s ON gs."subjectId" = s.id
				 LEFT JOIN users u ON gs."teacherId" = u.id
				 WHERE gs."groupId" = $1
				 ORDER BY s.semester, s.name`,
				[groupId],
			);

			return res.json({ subjects: result.rows });
		} catch (error) {
			this.logger.error('Get group subjects error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async linkToSpecialty(req: Request, res: Response): Promise<Response> {
		const { subjectId, specialtyId } = req.body;

		if (!subjectId || !specialtyId) {
			return res.status(400).json({ error: 'Subject ID and Specialty ID are required' });
		}

		try {
			const result = await this.pool.query(
				`INSERT INTO specialty_subjects ("specialtyId", "subjectId")
				 VALUES ($1, $2)
				 ON CONFLICT ("specialtyId", "subjectId") DO NOTHING
				 RETURNING *`,
				[specialtyId, subjectId],
			);

			if (result.rows.length === 0) {
				return res.status(400).json({ error: 'This link already exists' });
			}

			return res.status(201).json({ link: result.rows[0], message: 'Subject linked to specialty successfully' });
		} catch (error) {
			this.logger.error('Link subject to specialty error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}
}


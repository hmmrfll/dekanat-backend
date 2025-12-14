import { Request, Response } from 'express';
import { Pool } from 'pg';
import Logger from '../shared/logger/logger';

export default class GradesController {
	private readonly pool: Pool;
	private readonly logger: Logger;

	constructor(pool: Pool, logger: Logger) {
		this.pool = pool;
		this.logger = logger;
	}

	async getAll(req: Request, res: Response): Promise<Response> {
		try {
			const { studentId, subjectId, teacherId, semester, gradeType } = req.query;

			let query = `
				SELECT g.*,
					   s."firstName" as "studentFirstName", s."lastName" as "studentLastName",
					   t."firstName" as "teacherFirstName", t."lastName" as "teacherLastName",
					   subj.name as "subjectName"
				FROM grades g
				JOIN users s ON g."studentId" = s.id
				JOIN users t ON g."teacherId" = t.id
				JOIN subjects subj ON g."subjectId" = subj.id
				WHERE 1=1
			`;

			const params: any[] = [];
			let paramIndex = 1;

			if (studentId) {
				query += ` AND g."studentId" = $${paramIndex}`;
				params.push(studentId);
				paramIndex++;
			}

			if (subjectId) {
				query += ` AND g."subjectId" = $${paramIndex}`;
				params.push(subjectId);
				paramIndex++;
			}

			if (teacherId) {
				query += ` AND g."teacherId" = $${paramIndex}`;
				params.push(teacherId);
				paramIndex++;
			}

			if (semester) {
				query += ` AND g.semester = $${paramIndex}`;
				params.push(semester);
				paramIndex++;
			}

			if (gradeType) {
				query += ` AND g."gradeType" = $${paramIndex}`;
				params.push(gradeType);
				paramIndex++;
			}

			query += ' ORDER BY g.date DESC, g.id DESC';

			const result = await this.pool.query(query, params);

			return res.json({ grades: result.rows });
		} catch (error) {
			this.logger.error('Get all grades error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async getById(req: Request, res: Response): Promise<Response> {
		const { id } = req.params;

		try {
			const result = await this.pool.query(
				`SELECT g.*,
						s."firstName" as "studentFirstName", s."lastName" as "studentLastName",
						t."firstName" as "teacherFirstName", t."lastName" as "teacherLastName",
						subj.name as "subjectName"
				 FROM grades g
				 JOIN users s ON g."studentId" = s.id
				 JOIN users t ON g."teacherId" = t.id
				 JOIN subjects subj ON g."subjectId" = subj.id
				 WHERE g.id = $1`,
				[id],
			);

			if (result.rows.length === 0) {
				return res.status(404).json({ error: 'Grade not found' });
			}

			return res.json({ grade: result.rows[0] });
		} catch (error) {
			this.logger.error('Get grade by id error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async getStudentGrades(req: Request, res: Response): Promise<Response> {
		const { studentId } = req.params;
		const { semester } = req.query;

		try {
			let query = `
				SELECT g.*,
					   subj.name as "subjectName", subj.credits,
					   t."firstName" as "teacherFirstName", t."lastName" as "teacherLastName"
				FROM grades g
				JOIN subjects subj ON g."subjectId" = subj.id
				JOIN users t ON g."teacherId" = t.id
				WHERE g."studentId" = $1
			`;

			const params: any[] = [studentId];

			if (semester) {
				query += ' AND g.semester = $2';
				params.push(semester);
			}

			query += ' ORDER BY g.semester DESC, subj.name, g.date DESC';

			const result = await this.pool.query(query, params);

			return res.json({ grades: result.rows });
		} catch (error) {
			this.logger.error('Get student grades error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async create(req: Request, res: Response): Promise<Response> {
		const { studentId, subjectId, teacherId, gradeValue, gradeType, semester, date, comment } = req.body;

		if (!studentId || !subjectId || !teacherId || gradeValue === undefined || !gradeType || !semester) {
			return res.status(400).json({ error: 'Missing required fields' });
		}

		if (gradeValue < 0 || gradeValue > 100) {
			return res.status(400).json({ error: 'Grade value must be between 0 and 100' });
		}

		try {
			const result = await this.pool.query(
				`INSERT INTO grades ("studentId", "subjectId", "teacherId", "gradeValue", "gradeType", semester, date, comment)
				 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
				 RETURNING *`,
				[studentId, subjectId, teacherId, gradeValue, gradeType, semester, date || new Date(), comment || null],
			);

			return res.status(201).json({ grade: result.rows[0] });
		} catch (error) {
			this.logger.error('Create grade error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async update(req: Request, res: Response): Promise<Response> {
		const { id } = req.params;
		const { gradeValue, gradeType, date, comment } = req.body;

		try {
			const fields: string[] = [];
			const params: any[] = [];
			let paramIndex = 1;

			if (gradeValue !== undefined) {
				if (gradeValue < 0 || gradeValue > 100) {
					return res.status(400).json({ error: 'Grade value must be between 0 and 100' });
				}
				fields.push(`"gradeValue" = $${paramIndex}`);
				params.push(gradeValue);
				paramIndex++;
			}

			if (gradeType) {
				fields.push(`"gradeType" = $${paramIndex}`);
				params.push(gradeType);
				paramIndex++;
			}

			if (date) {
				fields.push(`date = $${paramIndex}`);
				params.push(date);
				paramIndex++;
			}

			if (comment !== undefined) {
				fields.push(`comment = $${paramIndex}`);
				params.push(comment);
				paramIndex++;
			}

			if (fields.length === 0) {
				return res.status(400).json({ error: 'No fields to update' });
			}

			fields.push(`"updatedAt" = CURRENT_TIMESTAMP`);
			params.push(id);

			const query = `UPDATE grades SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`;

			const result = await this.pool.query(query, params);

			if (result.rows.length === 0) {
				return res.status(404).json({ error: 'Grade not found' });
			}

			return res.json({ grade: result.rows[0] });
		} catch (error) {
			this.logger.error('Update grade error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async delete(req: Request, res: Response): Promise<Response> {
		const { id } = req.params;

		try {
			const result = await this.pool.query('DELETE FROM grades WHERE id = $1 RETURNING id', [id]);

			if (result.rows.length === 0) {
				return res.status(404).json({ error: 'Grade not found' });
			}

			return res.json({ message: 'Grade deleted successfully' });
		} catch (error) {
			this.logger.error('Delete grade error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}

	async getStatistics(req: Request, res: Response): Promise<Response> {
		const { studentId, subjectId, semester } = req.query;

		try {
			let query = `
				SELECT
					AVG("gradeValue") as "averageGrade",
					MIN("gradeValue") as "minGrade",
					MAX("gradeValue") as "maxGrade",
					COUNT(*) as "totalGrades"
				FROM grades
				WHERE 1=1
			`;

			const params: any[] = [];
			let paramIndex = 1;

			if (studentId) {
				query += ` AND "studentId" = $${paramIndex}`;
				params.push(studentId);
				paramIndex++;
			}

			if (subjectId) {
				query += ` AND "subjectId" = $${paramIndex}`;
				params.push(subjectId);
				paramIndex++;
			}

			if (semester) {
				query += ` AND semester = $${paramIndex}`;
				params.push(semester);
				paramIndex++;
			}

			const result = await this.pool.query(query, params);

			return res.json({ statistics: result.rows[0] });
		} catch (error) {
			this.logger.error('Get statistics error', error);
			return res.status(500).json({ error: 'Internal server error' });
		}
	}
}


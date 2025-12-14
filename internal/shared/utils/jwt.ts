import crypto from 'crypto';

export interface JwtPayload {
	userId: number;
	email: string;
	roleId: number;
	exp: number;
}

export class JwtUtil {
	private static secret: string = process.env.JWT_SECRET || 'ATHGft4PI3TUNqZ7AWse1ivPEdhj6dYPy0nx60d/kr0=';

	static sign(payload: Omit<JwtPayload, 'exp'>, expiresIn: string = '15m'): string {
		const header = {
			alg: 'HS256',
			typ: 'JWT',
		};

		const exp = this.parseExpiry(expiresIn);
		const fullPayload: JwtPayload = {
			...payload,
			exp,
		};

		const encodedHeader = Buffer.from(JSON.stringify(header)).toString('base64url');
		const encodedPayload = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');

		const signature = crypto
			.createHmac('sha256', this.secret)
			.update(`${encodedHeader}.${encodedPayload}`)
			.digest('base64url');

		return `${encodedHeader}.${encodedPayload}.${signature}`;
	}

	static verify(token: string): JwtPayload | null {
		try {
			const parts = token.split('.');
			if (parts.length !== 3) {
				return null;
			}

			const [encodedHeader, encodedPayload, signature] = parts;

			const expectedSignature = crypto
				.createHmac('sha256', this.secret)
				.update(`${encodedHeader}.${encodedPayload}`)
				.digest('base64url');

			if (signature !== expectedSignature) {
				return null;
			}

			const payload: JwtPayload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString());

			if (payload.exp && payload.exp < Date.now() / 1000) {
				return null;
			}

			return payload;
		} catch (error) {
			return null;
		}
	}

	private static parseExpiry(expiresIn: string): number {
		const now = Math.floor(Date.now() / 1000);
		const match = expiresIn.match(/^(\d+)([smhd])$/);

		if (!match) {
			throw new Error('Invalid expiry format');
		}

		const value = parseInt(match[1]);
		const unit = match[2];

		const multipliers: { [key: string]: number } = {
			s: 1,
			m: 60,
			h: 3600,
			d: 86400,
		};

		return now + value * multipliers[unit];
	}
}


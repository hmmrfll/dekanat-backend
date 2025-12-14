import crypto from 'crypto';

export class PasswordUtil {
	static hash(password: string): string {
		return crypto.createHash('sha256').update(password).digest('hex');
	}

	static verify(password: string, hash: string): boolean {
		const passwordHash = this.hash(password);
		return passwordHash === hash;
	}

	static generate(length: number = 12): string {
		const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
		let password = '';
		for (let i = 0; i < length; i++) {
			password += chars.charAt(Math.floor(Math.random() * chars.length));
		}
		return password;
	}
}


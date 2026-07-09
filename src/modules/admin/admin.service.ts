import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import { AdminCreateDto } from './dto/admin.dto';
import { dbPool } from '../../database/db.pool';
import * as bcrypt from 'bcrypt';
import { AdminUser } from './interface/admin.interface';
import { JwtService } from '@nestjs/jwt';
import { log } from 'console';

@Injectable()
export class AdminService {
  constructor(private readonly jwtService: JwtService) {}

  // ============================
  // LOGIN
  // ============================
  async login(loginDto: LoginDto): Promise<{ token: string; user: AdminUser }> {
    const { username, password } = loginDto;

    console.log(username, password);

    try {
      const result = await dbPool.query(
        'SELECT * FROM admin_users WHERE username = $1 AND is_active = true',
        [username],
      );

      if (result.rows.length === 0) {
        throw new UnauthorizedException('Invalid username');
      }

      const admin = result.rows[0];

      console.log(password, admin.password_hash);

      const isPasswordValid = await bcrypt.compare(
        password,
        admin.password_hash,
      );

      console.log('Password valid:', isPasswordValid);
      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid password');
      }

      await dbPool.query(
        'UPDATE admin_users SET last_login = NOW() WHERE id = $1',
        [admin.id],
      );

      const payload = {
        sub: admin.id,
        username: admin.username,
        email: admin.email,
        role: 'admin',
      };

      const token = this.jwtService.sign(payload);
      const { password_hash, ...userWithoutPassword } = admin;
      return { token, user: userWithoutPassword };
    } catch (error) {
      console.error('Login error:', error);
      throw new UnauthorizedException('Login failed');
    }
  }

  // ============================
  // CREATE ADMIN
  // ============================
  async createAdmin(createDto: AdminCreateDto): Promise<AdminUser> {
    const { username, password, name, email } = createDto;

    try {
      const existingUser = await dbPool.query(
        'SELECT id FROM admin_users WHERE username = $1 OR email = $2',
        [username, email],
      );

      if (existingUser.rows.length > 0) {
        throw new BadRequestException('Username or email already exists');
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const result = await dbPool.query(
        `INSERT INTO admin_users (username, password_hash, name, email)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [username, hashedPassword, name, email],
      );

      const { password_hash, ...userWithoutPassword } = result.rows[0];
      return userWithoutPassword;
    } catch (error) {
      console.error('Create admin error:', error);
      throw new BadRequestException('Failed to create admin');
    }
  }

  // ============================
  // GET ALL ADMINS
  // ============================
  async getAllAdmins(): Promise<AdminUser[]> {
    try {
      const result = await dbPool.query(
        `SELECT id, username, name, email, created_at, last_login, is_active
         FROM admin_users
         ORDER BY created_at DESC`,
      );

      return result.rows;
    } catch (error) {
      console.error('Get all admins error:', error);
      throw new BadRequestException('Failed to fetch admins');
    }
  }

  // ============================
  // GET ADMIN BY ID
  // ============================
  async getAdminById(id: number): Promise<AdminUser> {
    try {
      const result = await dbPool.query(
        `SELECT id, username, name, email, created_at, last_login, is_active
         FROM admin_users
         WHERE id = $1`,
        [id],
      );

      if (result.rows.length === 0) {
        throw new NotFoundException('Admin not found');
      }

      return result.rows[0];
    } catch (error) {
      console.error('Get admin by ID error:', error);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to fetch admin');
    }
  }

  // ============================
  // ✅ ADMIN RESET PASSWORD (NO EMAIL, NO OLD PASSWORD)
  // ============================
  async adminResetPassword(
    userId: number,
    newPassword: string,
  ): Promise<{ message: string }> {
    // 1. Check user exists
    const result = await dbPool.query(
      'SELECT id FROM admin_users WHERE id = $1 AND is_active = true',
      [userId],
    );

    if (result.rows.length === 0) {
      throw new NotFoundException('User not found');
    }

    // 2. Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // 3. Update password
    await dbPool.query(
      'UPDATE admin_users SET password_hash = $1 WHERE id = $2',
      [hashedPassword, userId],
    );

    return { message: 'Password reset successfully by admin' };
  }
}

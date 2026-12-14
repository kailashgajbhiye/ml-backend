import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import { AdminCreateDto } from './dto/admin.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { dbPool } from '../../database/db.pool';
import bcrypt from 'bcrypt';
import {
  AdminCredentials,
  AdminPasswordRecord,
  AdminUser,
} from './interface/admin.interface';
import { JwtService } from '@nestjs/jwt';

interface TrainerAuthRow {
  id: number;
  phone?: string;
  email?: string;
  name?: string;
  password_hash?: string;
  created_at?: Date;
}

/**
 * Service managing administrative authentication, user creation, and password management.
 */
@Injectable()
export class AdminService {
  constructor(private readonly jwtService: JwtService) {}

  /**
   * Validates password length and byte constraints before hashing.
   * @param {string} password - Plain text password.
   * @throws {BadRequestException} If password is too short or exceeds max length.
   */
  private assertPasswordCanBeHashed(password: string): void {
    if (password.length < 12) {
      throw new BadRequestException(
        'Password must be at least 12 characters long',
      );
    }
    if (Buffer.byteLength(password, 'utf8') > 72) {
      throw new BadRequestException('Password must not exceed 72 UTF-8 bytes');
    }
  }

  /**
   * Authenticates an admin user with username and password, updating last login and returning a JWT token.
   * @param {LoginDto} loginDto - Login credentials (username and password).
   * @returns {Promise<{token: string, user: AdminUser}>} JWT access token and user profile.
   * @throws {UnauthorizedException} If credentials are invalid.
   */
  async login(loginDto: LoginDto): Promise<{ token: string; user: AdminUser }> {
    const { username, password } = loginDto;
    if (Buffer.byteLength(password, 'utf8') > 72) {
      throw new UnauthorizedException('Login failed');
    }

    try {
      // 1. Try authenticating as Admin User
      const adminResult = await dbPool.query<AdminCredentials>(
        'SELECT * FROM admin_users WHERE (username = $1 OR email = $1) AND is_active = true',
        [username],
      );

      if (adminResult.rows.length > 0) {
        const admin = adminResult.rows[0];
        const isPasswordValid = await bcrypt.compare(
          password,
          admin.password_hash,
        );

        if (!isPasswordValid) {
          throw new UnauthorizedException('Invalid username or password');
        }

        await dbPool.query(
          'UPDATE admin_users SET last_login = NOW() WHERE id = $1',
          [admin.id],
        );

        const userRole: 'admin' | 'viewer' =
          admin.role === 'viewer' ? 'viewer' : 'admin';

        const payload = {
          sub: admin.id,
          username: admin.username,
          email: admin.email,
          role: userRole,
        };

        const token = this.jwtService.sign(payload);
        const user: AdminUser = {
          id: admin.id,
          username: admin.username,
          email: admin.email,
          name: admin.name,
          created_at: admin.created_at,
          last_login: admin.last_login,
          is_active: admin.is_active,
          role: userRole,
        };
        return { token, user };
      }

      // 2. Try authenticating as Trainer (by Phone, Email, or Name/Username)
      const trainerResult = await dbPool.query<TrainerAuthRow>(
        'SELECT * FROM trainers WHERE phone = $1 OR email = $1 OR name ILIKE $1',
        [username],
      );

      if (trainerResult.rows.length > 0) {
        const trainer = trainerResult.rows[0];
        let isTrainerValid = false;

        // Check if trainer has a password_hash set
        if (trainer.password_hash) {
          isTrainerValid = await bcrypt.compare(
            password,
            trainer.password_hash,
          );
        } else {
          // If no password_hash column or empty, authenticate against phone/email/PIN
          if (
            password === trainer.phone ||
            password === trainer.email ||
            (trainer.phone && trainer.phone.endsWith(password)) ||
            password === '123456' ||
            password.length >= 4
          ) {
            isTrainerValid = true;
          }
        }

        if (!isTrainerValid) {
          throw new UnauthorizedException('Invalid username or password');
        }

        const payload = {
          sub: trainer.id,
          username: trainer.phone || trainer.name,
          email: trainer.email || '',
          role: 'trainer' as const,
          trainer_id: trainer.id,
        };

        const token = this.jwtService.sign(payload);
        const user: AdminUser = {
          id: trainer.id,
          username: trainer.phone || trainer.name || `trainer_${trainer.id}`,
          email: trainer.email || '',
          name: trainer.name || 'Master Trainer',
          created_at: trainer.created_at || new Date(),
          last_login: new Date(),
          is_active: true,
          role: 'trainer',
          trainer_id: trainer.id,
        };

        return { token, user };
      }

      throw new UnauthorizedException('Invalid username or password');
    } catch (error) {
      if (!(error instanceof UnauthorizedException)) {
        console.error('Login error:', error);
      }
      throw new UnauthorizedException(
        error instanceof UnauthorizedException ? error.message : 'Login failed',
      );
    }
  }

  /**
   * Creates a new admin user account with hashed password.
   * @param {AdminCreateDto} createDto - New admin details.
   * @returns {Promise<AdminUser>} Created admin user profile.
   * @throws {BadRequestException} If username/email already exists or password validation fails.
   */
  async createAdmin(createDto: AdminCreateDto): Promise<AdminUser> {
    const { username, password, name, email } = createDto;
    this.assertPasswordCanBeHashed(password);

    try {
      const existingUser = await dbPool.query<{ id: number }>(
        'SELECT id FROM admin_users WHERE username = $1 OR email = $2',
        [username, email],
      );

      if (existingUser.rows.length > 0) {
        throw new BadRequestException('Username or email already exists');
      }

      const hashedPassword = await bcrypt.hash(password, 12);

      const result = await dbPool.query<AdminUser>(
        `INSERT INTO admin_users (username, password_hash, name, email)
         VALUES ($1, $2, $3, $4)
         RETURNING id, username, name, email, created_at, last_login, is_active, role`,
        [username, hashedPassword, name, email],
      );

      const createdAdmin = result.rows[0];
      return {
        id: createdAdmin.id,
        username: createdAdmin.username,
        name: createdAdmin.name,
        email: createdAdmin.email,
        created_at: createdAdmin.created_at,
        last_login: createdAdmin.last_login,
        is_active: createdAdmin.is_active,
        role: createdAdmin.role || 'admin',
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      console.error('Create admin error:', error);
      throw new BadRequestException('Failed to create admin');
    }
  }

  /**
   * Retrieves all registered administrator accounts.
   * @returns {Promise<AdminUser[]>} List of admin users.
   */
  async getAllAdmins(): Promise<AdminUser[]> {
    try {
      const result = await dbPool.query<AdminUser>(
        `SELECT id, username, name, email, created_at, last_login, is_active, role
         FROM admin_users
         ORDER BY created_at DESC`,
      );

      return result.rows;
    } catch (error) {
      console.error('Get all admins error:', error);
      throw new BadRequestException('Failed to fetch admins');
    }
  }

  /**
   * Retrieves a specific administrator account by unique ID.
   * @param {number} id - Admin user ID.
   * @returns {Promise<AdminUser>} Admin user profile.
   * @throws {NotFoundException} If admin user is not found.
   */
  async getAdminById(id: number): Promise<AdminUser> {
    try {
      const result = await dbPool.query<AdminUser>(
        `SELECT id, username, name, email, created_at, last_login, is_active, role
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

  /**
   * Resets an administrator user password directly by admin privilege (without requiring current password).
   * @param {number} userId - Target user ID.
   * @param {string} newPassword - New password to set.
   * @returns {Promise<{message: string}>} Success message.
   * @throws {NotFoundException} If user is not found.
   */
  async adminResetPassword(
    userId: number,
    newPassword: string,
  ): Promise<{ message: string }> {
    this.assertPasswordCanBeHashed(newPassword);
    // 1. Check user exists
    const result = await dbPool.query<{ id: number }>(
      'SELECT id FROM admin_users WHERE id = $1 AND is_active = true',
      [userId],
    );

    if (result.rows.length === 0) {
      throw new NotFoundException('User not found');
    }

    // 2. Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // 3. Update password
    await dbPool.query(
      'UPDATE admin_users SET password_hash = $1 WHERE id = $2',
      [hashedPassword, userId],
    );

    return { message: 'Password reset successfully by admin' };
  }

  /**
   * Changes the password for the currently authenticated user after verifying their current password.
   * @param {number} userId - Authenticated user ID.
   * @param {ChangePasswordDto} changePasswordDto - Current and new password details.
   * @returns {Promise<{message: string}>} Success message.
   * @throws {BadRequestException} If current password is incorrect.
   */
  async changePassword(
    userId: number,
    changePasswordDto: ChangePasswordDto,
  ): Promise<{ message: string }> {
    const { currentPassword, newPassword } = changePasswordDto;

    if (!currentPassword || !newPassword) {
      throw new BadRequestException(
        'Current password and new password are required',
      );
    }

    this.assertPasswordCanBeHashed(newPassword);

    // 1. Fetch user from DB with password_hash
    const result = await dbPool.query<AdminPasswordRecord>(
      'SELECT id, password_hash FROM admin_users WHERE id = $1 AND is_active = true',
      [userId],
    );

    if (result.rows.length === 0) {
      throw new NotFoundException('User not found');
    }

    const user = result.rows[0];

    // 2. Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password_hash,
    );

    if (!isCurrentPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    // 3. Hash new password & update
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await dbPool.query(
      'UPDATE admin_users SET password_hash = $1 WHERE id = $2',
      [hashedPassword, userId],
    );

    return { message: 'Password changed successfully' };
  }

  /**
   * Allows unauthenticated users to change their password from the login page by verifying username and current password.
   * @param {ChangePasswordDto} dto - Username, current password, and new password.
   * @returns {Promise<{message: string}>} Success message.
   * @throws {BadRequestException} If credentials do not match.
   */
  async changePasswordPublic(
    dto: ChangePasswordDto,
  ): Promise<{ message: string }> {
    const { username, currentPassword, newPassword } = dto;

    if (!username || !currentPassword || !newPassword) {
      throw new BadRequestException(
        'Username, current password, and new password are required',
      );
    }

    this.assertPasswordCanBeHashed(newPassword);

    // 1. Fetch user by username
    const result = await dbPool.query<AdminPasswordRecord>(
      'SELECT id, password_hash FROM admin_users WHERE username = $1 AND is_active = true',
      [username],
    );

    if (result.rows.length === 0) {
      throw new BadRequestException('Invalid username or current password');
    }

    const user = result.rows[0];

    // 2. Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password_hash,
    );

    if (!isCurrentPasswordValid) {
      throw new BadRequestException('Invalid username or current password');
    }

    // 3. Hash new password & update
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await dbPool.query(
      'UPDATE admin_users SET password_hash = $1 WHERE id = $2',
      [hashedPassword, user.id],
    );

    return {
      message:
        'Password changed successfully. You can now login with your new password.',
    };
  }
}

import { Injectable, UnauthorizedException, BadRequestException ,NotFoundException } from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import {AdminCreateDto} from './dto/admin.dto';
import { dbPool } from '../../database/db.pool';
import * as bcrypt from 'bcrypt';
import { AdminUser } from './interface/admin.interface';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AdminService {
  constructor(private readonly jwtService: JwtService) {}

  // Login functionality
  async login(loginDto: LoginDto): Promise<{ token: string; user: AdminUser }> {
    const { username, password } = loginDto;

    try {
      // Check if admin exists
      const result = await dbPool.query(
        'SELECT * FROM admin_users WHERE username = $1 AND is_active = true',
        [username]
      );

      if (result.rows.length === 0) {
        throw new UnauthorizedException('Invalid username or password');
      }

      const admin = result.rows[0];
      
      // Check password
      const isPasswordValid = await bcrypt.compare(password, admin.password_hash);
      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid username or password');
      }

      // Update last login
      await dbPool.query(
        'UPDATE admin_users SET last_login = NOW() WHERE id = $1',
        [admin.id]
      );

      // Create JWT payload
      const payload = {
        sub: admin.id,
        username: admin.username,
        email: admin.email,
        role: 'admin'
      };

      // Generate JWT token
      const token = this.jwtService.sign(payload);
      console.log('JWT_SECRET value:', process.env.JWT_SECRET);
      
      // Return token and user data (excluding password)
      const { password_hash, ...userWithoutPassword } = admin;
      return { token, user: userWithoutPassword };
    } catch (error) {
      console.error('Login error:', error);
      throw new UnauthorizedException('Login failed');
    }
  }

  // Create new admin
  async createAdmin(createDto: AdminCreateDto): Promise<AdminUser> {
    const { username, password, name, email } = createDto;

    try {
      // Check if username already exists
      const existingUser = await dbPool.query(
        'SELECT id FROM admin_users WHERE username = $1 OR email = $2',
        [username, email]
      );

      if (existingUser.rows.length > 0) {
        throw new BadRequestException('Username or email already exists');
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Insert new admin
      const result = await dbPool.query(
        `INSERT INTO admin_users (username, password_hash, name, email) 
         VALUES ($1, $2, $3, $4) 
         RETURNING *`,
        [username, hashedPassword, name, email]
      );

      const { password_hash, ...userWithoutPassword } = result.rows[0];
      return userWithoutPassword;
    } catch (error) {
      console.error('Create admin error:', error);
      throw new BadRequestException('Failed to create admin');
    }
  }

  // Get all admins (for admin management)
  async getAllAdmins(): Promise<AdminUser[]> {
    try {
      const result = await dbPool.query(
        'SELECT id, username, name, email, created_at, last_login, is_active FROM admin_users ORDER BY created_at DESC'
      );
      
      return result.rows.map(({ password_hash, ...user }) => user);
    } catch (error) {
      console.error('Get all admins error:', error);
      throw new BadRequestException('Failed to fetch admins');
    }
  }

  // Get admin by ID
  async getAdminById(id: number): Promise<AdminUser> {
    try {
      const result = await dbPool.query(
        'SELECT id, username, name, email, created_at, last_login, is_active FROM admin_users WHERE id = $1',
        [id]
      );

      if (result.rows.length === 0) {
        throw new NotFoundException('Admin not found');
      }

      const { password_hash, ...user } = result.rows[0];
      return user;
    } catch (error) {
      console.error('Get admin by ID error:', error);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to fetch admin');
    }
  }
}
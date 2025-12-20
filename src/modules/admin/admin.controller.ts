import { 
  Controller, 
  Post, 
  Get, 
  Body, 
  UseGuards,
  HttpCode,
  HttpStatus,
  Param
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiHeader,ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { LoginDto } from './dto/login.dto';
import {AdminCreateDto} from './dto/admin.dto';
import { AuthGuard } from '../../utils/auth.guard';
import { ApiKeyGuard } from '../../utils/api-key.guard';



@ApiTags('Admin')
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Admin Login', 
    description: 'Login to the system with username and password. Returns JWT token for authentication.' 
  })
  @ApiBody({ 
    type: LoginDto,
    description: 'Login credentials',
    examples: {
      example1: {
        summary: 'Sample login data',
        value: {
          username: 'Admin',
          password: 'password123'
        }
      }
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Login successful',
    schema: {
      example: {
        token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        user: {
          id: 1,
          username: 'admin',
          name: 'Admin User',
          email: 'admin@example.com',
          created_at: '2025-01-01T00:00:00.000Z',
          last_login: '2025-01-01T00:00:00.000Z',
          is_active: true
        }
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async login(@Body() loginDto: LoginDto) {
    return await this.adminService.login(loginDto);
  }

  @Post('create')
  @UseGuards(ApiKeyGuard)  // Global API Key required
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Create new admin', 
    description: 'Create a new admin user. Requires valid API key in headers.' 
  })
  @ApiBody({ 
    type: AdminCreateDto,
    description: 'New admin details',
    examples: {
      example1: {
        summary: 'Sample admin creation',
        value: {
          username: 'newadmin',
          password: 'password123',
          name: 'New Admin',
          email: 'newadmin@example.com'
        }
      }
    }
  })
  @ApiHeader({
    name: 'X-API-Key',
    description: 'Global API Key for admin creation',
    required: true,
    example: 'your-global-api-key-here'
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Admin created successfully',
    schema: {
      example: {
        id: 2,
        username: 'newadmin',
        name: 'New Admin',
        email: 'newadmin@example.com',
        created_at: '2025-01-01T00:00:00.000Z',
        last_login: null,
        is_active: true
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Invalid API key' })
  async createAdmin(@Body() createDto: AdminCreateDto) {
    return await this.adminService.createAdmin(createDto);
  }

  @Get('all')
  @UseGuards(AuthGuard)  // Both JWT and API Key required
  @ApiOperation({ 
    summary: 'Get all admins', 
    description: 'Get list of all admin users. Requires both JWT token .' 
  })
  @ApiBearerAuth()  // JWT token required
  @ApiResponse({ 
    status: 200, 
    description: 'List of admins retrieved successfully',
    schema: {
      example: [
        {
          id: 1,
          username: 'admin',
          name: 'Admin User',
          email: 'admin@example.com',
          created_at: '2025-01-01T00:00:00.000Z',
          last_login: '2025-01-01T00:00:00.000Z',
          is_active: true
        }
      ]
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getAllAdmins() {
    return await this.adminService.getAllAdmins();
  }

  @Get(':id')
  @UseGuards(AuthGuard)
  @ApiOperation({ 
    summary: 'Get admin by ID', 
    description: 'Get specific admin details by ID. Requires both JWT token and API key.' 
  })
  @ApiBearerAuth()
  @ApiParam({ name: 'id', description: 'Admin ID', type: Number })
  @ApiResponse({ 
    status: 200, 
    description: 'Admin details retrieved successfully',
    schema: {
      example: {
        id: 1,
        username: 'Admin',
        name: 'Admin User',
        email: 'admin@example.com',
        created_at: '2025-01-01T00:00:00.000Z',
        last_login: '2025-01-01T00:00:00.000Z',
        is_active: true
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Admin not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getAdminById(@Param('id') id: number) {
    return await this.adminService.getAdminById(id);
  }
}
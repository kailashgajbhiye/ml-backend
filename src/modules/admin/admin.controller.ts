import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  Param,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiHeader,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { LoginDto } from './dto/login.dto';
import { AdminCreateDto } from './dto/admin.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { AuthGuard } from '../../utils/auth.guard';
import { ApiKeyGuard } from '../../utils/api-key.guard';

@ApiTags('Admin')
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // ============================
  // LOGIN
  // ============================
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Admin Login',
    description:
      'Login to the system with username and password. Returns JWT token.',
  })
  @ApiBody({ type: LoginDto })
  async login(@Body() loginDto: LoginDto) {
    return await this.adminService.login(loginDto);
  }

  // ============================
  // CREATE ADMIN
  // ============================
  @Post('create')
  @UseGuards(ApiKeyGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create new admin',
    description: 'Create a new admin user (API Key required)',
  })
  @ApiBody({ type: AdminCreateDto })
  @ApiHeader({
    name: 'X-API-Key',
    required: true,
  })
  async createAdmin(@Body() createDto: AdminCreateDto) {
    return await this.adminService.createAdmin(createDto);
  }

  // ============================
  // GET ALL ADMINS
  // ============================
  @Get('all')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all admins' })
  async getAllAdmins() {
    return await this.adminService.getAllAdmins();
  }

  // ============================
  // GET ADMIN BY ID
  // ============================
  @Get(':id')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiParam({ name: 'id', type: Number })
  @ApiOperation({ summary: 'Get admin by ID' })
  async getAdminById(@Param('id') id: number) {
    return await this.adminService.getAdminById(id);
  }

  // ============================
  // ✅ ADMIN RESET PASSWORD (NO EMAIL, NO OLD PASSWORD)
  // ============================
  @Post('reset-user-password')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Admin reset user password',
    description:
      'Admin can reset any user password without email or old password',
  })
  @ApiBody({
    schema: {
      example: {
        userId: 3,
        newPassword: 'Temp@1234',
      },
    },
  })
  async adminResetPassword(
    @Body() body: { userId: number; newPassword: string },
  ) {
    return await this.adminService.adminResetPassword(
      body.userId,
      body.newPassword,
    );
  }

  // ============================
  // ✅ USER CHANGE PASSWORD (REQUIRES CURRENT PASSWORD)
  // ============================
  @Post('change-password')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Change user password',
    description:
      'Allows logged in user to change their password by verifying current password',
  })
  @ApiBody({ type: ChangePasswordDto })
  async changePassword(
    @Req() req: any,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    const userId = changePasswordDto.userId || req.user?.sub || req.user?.id;
    return await this.adminService.changePassword(userId, changePasswordDto);
  }

  // ============================
  // ✅ PUBLIC CHANGE PASSWORD (UNAUTHENTICATED)
  // ============================
  @Post('change-password-public')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Public change user password from login page',
    description:
      'Allows unauthenticated users to change their password by validating username and current password',
  })
  @ApiBody({ type: ChangePasswordDto })
  async changePasswordPublic(@Body() changePasswordDto: ChangePasswordDto) {
    return await this.adminService.changePasswordPublic(changePasswordDto);
  }

  // ============================
  // ✅ PUBLIC FORGOT PASSWORD (UNAUTHENTICATED RESET BY USERNAME OR EMAIL)
  // ============================
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Public forgot password reset',
    description:
      'Allows unauthenticated users to reset forgotten password using username or email',
  })
  @ApiBody({ type: ForgotPasswordDto })
  async forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto) {
    return await this.adminService.forgotPassword(forgotPasswordDto);
  }

  //for development purposes only, to reset the password of the first admin user

  @Post('dev-reset-password')
  async devResetPassword() {
    return this.adminService.adminResetPassword(1, 'Admin@123');
  }
}

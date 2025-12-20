import { 
  Controller, 
  Post, 
  Get, 
  Put, 
  Delete, 
  Body, 
  Param, 
  Query, 
  UseGuards,
  HttpCode,
  HttpStatus,
  UploadedFile,
  UseInterceptors
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiBearerAuth, ApiParam, ApiQuery, ApiConsumes } from '@nestjs/swagger';
import { TrainerService } from './trainer.service';
import { CreateTrainerDto, UpdateTrainerDto, TrainerQueryDto } from './dto/trainer.dto';
import { AuthGuard } from '../../utils/auth.guard';
import { ApiKeyGuard } from '../../utils/api-key.guard';
import { FileInterceptor } from '@nestjs/platform-express';

@ApiTags('Trainer')
@Controller('trainers')
export class TrainerController {
  constructor(private readonly trainerService: TrainerService) {}

  @Post()
  @UseGuards(AuthGuard, ApiKeyGuard)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Create new trainer', 
    description: 'Create a new trainer. Requires JWT token and API key.' 
  })
  @ApiBearerAuth()
  @ApiBody({ 
    type: CreateTrainerDto,
    description: 'New trainer details',
    examples: {
      example1: {
        summary: 'Sample trainer creation',
        value: {
          name: 'John Doe',
          phone: '9876543210',
          email: 'john@example.com',
          bio: 'Experienced trainer in digital literacy',
          profile_image_url: 'https://example.com/image.jpg'
        }
      }
    }
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Trainer created successfully',
    schema: {
      example: {
        id: 1,
        name: 'John Doe',
        phone: '9876543210',
        email: 'john@example.com',
        bio: 'Experienced trainer in digital literacy',
        profile_image_url: 'https://example.com/image.jpg',
        created_at: '2025-01-01T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async createTrainer(@Body() createDto: CreateTrainerDto) {
    return await this.trainerService.createTrainer(createDto);
  }

  @Get()
  @UseGuards(AuthGuard, ApiKeyGuard)
  @ApiOperation({ 
    summary: 'Get all trainers', 
    description: 'Get list of all trainers with optional filters. Requires JWT token and API key.' 
  })
  @ApiBearerAuth()
  @ApiQuery({ name: 'search', required: false, description: 'Search by name, email, or phone', type: String })
  @ApiQuery({ name: 'district', required: false, description: 'Filter by district', type: String })
  @ApiQuery({ name: 'block', required: false, description: 'Filter by block', type: String })
  @ApiQuery({ name: 'page', required: false, description: 'Page number (default: 1)', type: Number })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page (default: 10)', type: Number })
  @ApiResponse({ 
    status: 200, 
    description: 'List of trainers retrieved successfully',
    schema: {
      example: [
        {
          id: 1,
          name: 'John Doe',
          phone: '9876543210',
          email: 'john@example.com',
          bio: 'Experienced trainer in digital literacy',
          profile_image_url: 'https://example.com/image.jpg',
          created_at: '2025-01-01T00:00:00.000Z'
        }
      ]
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getAllTrainers(@Query() queryDto: TrainerQueryDto) {
    return await this.trainerService.getAllTrainers(queryDto);
  }

  @Get(':id')
  @UseGuards(AuthGuard, ApiKeyGuard)
  @ApiOperation({ 
    summary: 'Get trainer by ID', 
    description: 'Get specific trainer details by ID. Requires JWT token and API key.' 
  })
  @ApiBearerAuth()
  @ApiParam({ name: 'id', description: 'Trainer ID', type: Number })
  @ApiResponse({ 
    status: 200, 
    description: 'Trainer details retrieved successfully',
    schema: {
      example: {
        id: 1,
        name: 'John Doe',
        phone: '9876543210',
        email: 'john@example.com',
        bio: 'Experienced trainer in digital literacy',
        profile_image_url: 'https://example.com/image.jpg',
        created_at: '2025-01-01T00:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Trainer not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getTrainerById(@Param('id') id: number) {
    return await this.trainerService.getTrainerById(id);
  }

  @Put(':id')
  @UseGuards(AuthGuard, ApiKeyGuard)
  @ApiOperation({ 
    summary: 'Update trainer', 
    description: 'Update trainer details. Requires JWT token and API key.' 
  })
  @ApiBearerAuth()
  @ApiParam({ name: 'id', description: 'Trainer ID', type: Number })
  @ApiBody({ 
    type: UpdateTrainerDto,
    description: 'Fields to update',
    examples: {
      example1: {
        summary: 'Sample update data',
        value: {
          name: 'John Smith',
          bio: 'Updated bio for John Smith',
          profile_image_url: 'https://example.com/new-image.jpg'
        }
      }
    }
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Trainer updated successfully',
    schema: {
      example: {
        id: 1,
        name: 'John Smith',
        phone: '9876543210',
        email: 'john@example.com',
        bio: 'Updated bio for John Smith',
        profile_image_url: 'https://example.com/new-image.jpg',
        created_at: '2025-01-01T00:00:00.000Z',
        updated_at: '2025-01-01T12:00:00.000Z'
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Trainer not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async updateTrainer(@Param('id') id: number, @Body() updateDto: UpdateTrainerDto) {
    return await this.trainerService.updateTrainer(id, updateDto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard, ApiKeyGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ 
    summary: 'Delete trainer', 
    description: 'Delete trainer by ID. Requires JWT token and API key.' 
  })
  @ApiBearerAuth()
  @ApiParam({ name: 'id', description: 'Trainer ID', type: Number })
  @ApiResponse({ status: 204, description: 'Trainer deleted successfully' })
  @ApiResponse({ status: 404, description: 'Trainer not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async deleteTrainer(@Param('id') id: number) {
    await this.trainerService.deleteTrainer(id);
  }

  // Upload trainer photo
  @Post(':id/upload-photo')
  @UseGuards(AuthGuard, ApiKeyGuard)
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ 
    summary: 'Upload trainer photo', 
    description: 'Upload photo for a specific trainer. Requires JWT token and API key.' 
  })
  @ApiConsumes('multipart/form-data')
  @ApiBearerAuth()
  @ApiResponse({ 
    status: 200, 
    description: 'Photo uploaded successfully',
    schema: {
      example: {
        file_url: "http://localhost:3000/uploads/trainer_1234567890_abc123def456.jpg",
        file_name: "trainer_1234567890_abc123def456.jpg",
        file_size: 123456,
        file_type: "image/jpeg",
        reference_id: 1,
        type: "trainer",
        uploaded_at: "2025-01-01T00:00:00.000Z"
      }
    }
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async uploadTrainerPhoto(
    @Param('id') trainerId: number,
    @UploadedFile() file: Express.Multer.File
  ) {
    return await this.trainerService.uploadTrainerPhoto(trainerId, file);
  }
}
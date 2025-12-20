import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { DashboardViewService } from './dashboard-view.service';
import { DashboardViewQueryDto } from './dto/dashboard-view.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AuthGuard } from '../../utils/auth.guard';
import { ApiKeyGuard } from '../../utils/api-key.guard';

@ApiTags('Dashboard View')
@Controller('dashboard-view')
export class DashboardViewController {
  constructor(private readonly dashboardViewService: DashboardViewService) {}

  @Get('data')
  @UseGuards(AuthGuard)
  @ApiOperation({ 
    summary: 'Get dashboard view data', 
    description: 'Get complete dashboard view data from training_dashboard view with optional filters. Requires JWT token and API key.' 
  })
  @ApiBearerAuth()
  @ApiQuery({ name: 'district', required: false, description: 'Filter by district', type: String })
  @ApiQuery({ name: 'block', required: false, description: 'Filter by block', type: String })
  @ApiQuery({ name: 'village', required: false, description: 'Filter by village', type: String })
  @ApiQuery({ name: 'state', required: false, description: 'Filter by state', type: String })
  @ApiQuery({ name: 'start_date', required: false, description: 'Filter from start date (YYYY-MM-DD)', type: String })
  @ApiQuery({ name: 'end_date', required: false, description: 'Filter to end date (YYYY-MM-DD)', type: String })
  @ApiQuery({ name: 'subject', required: false, description: 'Filter by subject', type: String })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by status', type: String })
  @ApiQuery({ name: 'trainer_id', required: false, description: 'Filter by trainer ID', type: Number })
  @ApiQuery({ name: 'category', required: false, description: 'Filter by category', type: String })
  @ApiQuery({ name: 'caste', required: false, description: 'Filter by caste', type: String })
  @ApiQuery({ name: 'page', required: false, description: 'Page number (default: 1)', type: Number })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page (default: 10)', type: Number })
  @ApiResponse({ 
    status: 200, 
    description: 'Dashboard view data retrieved successfully',
    schema: {
      example: {
        data: [
          {
            training_id: 1,
            trainer_name: "John Doe",
            trainer_phone: "9876543210",
            subject_name: "Digital Literacy",
            village: "Chingali",
            block: "Khairagarh",
            district: "Khairagarh-Chhuikhadan-Gandai",
            state: "Chhattisgarh",
            pincode: "495689",
            latitude: 21.5678,
            longitude: 81.2345,
            address_line: "Main Road, Chingali Village",
            start_date: "2025-06-27T09:00:00.000Z",
            end_date: "2025-06-27T17:00:00.000Z",
            status: "completed",
            max_participants: 50,
            actual_participants: 45,
            total_participants: 45,
            participant_names: "Dasmal Sahu, Bharti Sahu, ...",
            educations: "8th, 10th, ...",
            castes: "OBC, SC, ...",
            categories: "Women, Youth, ...",
            attendance_statuses: "present, present, ...",
            participant_images: ["https://example.com/image1.jpg", "https://example.com/image2.jpg"],
            training_center_photos: ["https://example.com/training1.jpg"],
            participant_training_photos: ["https://example.com/participant1.jpg"]
          }
        ],
        total: 1,
        filters: {
          district: "Khairagarh",
          start_date: "2025-01-01",
          end_date: "2025-12-31"
        },
        generated_at: "2025-01-01T00:00:00.000Z"
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getDashboardViewData(@Query() queryDto: DashboardViewQueryDto) {
    return await this.dashboardViewService.getDashboardViewData(queryDto);
  }

  @Get('map')
  @UseGuards(AuthGuard)
  @ApiOperation({ 
    summary: 'Get dashboard view data for map', 
    description: 'Get dashboard view data with location coordinates for map display. Requires JWT token and API key.' 
  })
  @ApiBearerAuth()
  @ApiQuery({ name: 'district', required: false, description: 'Filter by district', type: String })
  @ApiQuery({ name: 'block', required: false, description: 'Filter by block', type: String })
  @ApiQuery({ name: 'state', required: false, description: 'Filter by state', type: String })
  @ApiQuery({ name: 'start_date', required: false, description: 'Filter from start date (YYYY-MM-DD)', type: String })
  @ApiQuery({ name: 'end_date', required: false, description: 'Filter to end date (YYYY-MM-DD)', type: String })
  @ApiQuery({ name: 'subject', required: false, description: 'Filter by subject', type: String })
  @ApiQuery({ name: 'status', required: false, description: 'Filter by status', type: String })
  @ApiResponse({ 
    status: 200, 
    description: 'Dashboard view data for map retrieved successfully',
    schema: {
      example: {
        data: [
          {
            training_id: 1,
            trainer_name: "John Doe",
            subject_name: "Digital Literacy",
            village: "Chingali",
            block: "Khairagarh",
            district: "Khairagarh-Chhuikhadan-Gandai",
            state: "Chhattisgarh",
            latitude: 21.5678,
            longitude: 81.2345,
            start_date: "2025-06-27T09:00:00.000Z",
            status: "completed",
            total_participants: 45,
            participant_names: "Dasmal Sahu, Bharti Sahu, ..."
          }
        ],
        total: 1,
        filters: {
          district: "Khairagarh",
          subject: "Digital Literacy"
        },
        generated_at: "2025-01-01T00:00:00.000Z"
      }
    }
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getDashboardViewForMap(@Query() queryDto: DashboardViewQueryDto) {
    return await this.dashboardViewService.getDashboardViewForMap(queryDto);
  }
}
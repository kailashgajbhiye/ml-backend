import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { ParticipantExperienceService } from './participant-experience.service';
import {
  CreateParticipantExperienceDto,
  UpdateParticipantExperienceDto,
} from './dto/participant-experience.dto';
import { AuthGuard } from '../../utils/auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Participant Experience')
@Controller('participant-experiences')
@UseGuards(AuthGuard, RolesGuard)
export class ParticipantExperienceController {
  constructor(private readonly service: ParticipantExperienceService) {}

  @Post()
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create participant experience review' })
  @ApiBearerAuth()
  async create(@Body() dto: CreateParticipantExperienceDto) {
    return await this.service.create(dto);
  }

  @Get()
  @Roles('admin', 'viewer')
  @ApiOperation({ summary: 'Get all participant experiences' })
  @ApiBearerAuth()
  async findAll() {
    return await this.service.findAll();
  }

  @Get(':id')
  @Roles('admin', 'viewer')
  @ApiOperation({ summary: 'Get participant experience by ID' })
  @ApiBearerAuth()
  @ApiParam({ name: 'id', type: Number })
  async findOne(@Param('id') id: number) {
    return await this.service.findOne(id);
  }

  @Put(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Update participant experience' })
  @ApiBearerAuth()
  @ApiParam({ name: 'id', type: Number })
  async update(
    @Param('id') id: number,
    @Body() dto: UpdateParticipantExperienceDto,
  ) {
    return await this.service.update(id, dto);
  }

  @Delete(':id')
  @Roles('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete participant experience' })
  @ApiBearerAuth()
  @ApiParam({ name: 'id', type: Number })
  async remove(@Param('id') id: number) {
    await this.service.remove(id);
  }
}

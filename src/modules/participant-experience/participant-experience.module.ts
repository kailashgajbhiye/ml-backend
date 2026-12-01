import { Module } from '@nestjs/common';
import { ParticipantExperienceService } from './participant-experience.service';
import { ParticipantExperienceController } from './participant-experience.controller';

@Module({
  controllers: [ParticipantExperienceController],
  providers: [ParticipantExperienceService],
  exports: [ParticipantExperienceService],
})
export class ParticipantExperienceModule {}

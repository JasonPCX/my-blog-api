import { Module } from '@nestjs/common';
import { OpenAiService } from './services/openai.service';

@Module({
  exports: [OpenAiService],
  providers: [OpenAiService],
})
export class AiModule {}

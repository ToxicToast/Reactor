import { Module } from '@nestjs/common';
import { SessionController } from './controllers/index.js';

@Module({
  controllers: [SessionController],
})
export class SessionModule {}

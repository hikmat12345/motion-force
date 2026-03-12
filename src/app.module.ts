import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';

// Existing modules
import { MediaModule } from './modules/media/media.module';
import { TranscriptionModule } from './modules/transcription/transcription.module';
import { RenderingModule } from './modules/rendering/rendering.module';

// New modules
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { CreditsModule } from './modules/credits/credits.module';
import { SubscriptionsModule } from './modules/subscriptions/subscriptions.module';
import { AiModule } from './modules/ai/ai.module';
import { StoriesModule } from './modules/stories/stories.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { ContentToolsModule } from './modules/content-tools/content-tools.module';

// Entities
import { User } from './modules/users/entities/user.entity';
import { Story } from './modules/stories/entities/story.entity';
import { ProjectItem } from './modules/projects/entities/project-item.entity';

// Guards & Interceptors
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

// App controller/service
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    // ─── Configuration ─────────────────────────────────────────────────────
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),

    // ─── Database (PostgreSQL via TypeORM) ──────────────────────────────────
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 5432),
        username: config.get('DB_USER', 'postgres'),
        password: config.get('DB_PASSWORD', 'postgres'),
        database: config.get('DB_NAME', 'motionforce'),
        entities: [User, Story, ProjectItem],
        synchronize: config.get('NODE_ENV') !== 'production', // auto-migrate in dev
        ssl: config.get('DB_SSL') === 'true' ? { rejectUnauthorized: false } : false,
        logging: config.get('NODE_ENV') === 'development',
      }),
    }),

    // ─── Feature modules ────────────────────────────────────────────────────
    AuthModule,
    UsersModule,
    CreditsModule,
    SubscriptionsModule,
    AiModule,
    StoriesModule,
    ProjectsModule,
    ContentToolsModule,

    // ─── Existing modules (video editor) ────────────────────────────────────
    MediaModule,
    TranscriptionModule,
    RenderingModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Apply JWT guard globally — use @Public() to opt out on specific routes
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    // Apply response transform globally
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
  ],
})
export class AppModule {}

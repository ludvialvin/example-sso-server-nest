import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import hbs from 'hbs';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.use(cookieParser());

  // Security headers hanya aktif di production, nonaktif saat development
  if (process.env.NODE_ENV === 'production') {
    app.use(helmet());
  }

  hbs.registerHelper('firstLetter', (str?: string) =>
    str ? String(str).charAt(0).toUpperCase() : '',
  );

  // Setup View Engine (Hbs) untuk UI SSO Server
  app.useStaticAssets(join(__dirname, 'public'));
  app.setBaseViewsDir(join(__dirname, 'views'));
  app.setViewEngine('hbs');

  // Dynamic CORS Configuration
  app.enableCors({
    origin: (origin, callback) => {
      // Izinkan request tanpa origin (seperti mobile app/curl) atau origin tertentu
      if (
        !origin ||
        origin.endsWith('.domain.com') ||
        origin.includes('localhost')
      ) {
        callback(null, true);
      } else {
        callback(new Error('Blocked by CORS'));
      }
    },
    credentials: true, // Wajib aktif untuk membaca cookie
  });

  await app.listen(3001);
  console.log('SSO Server running on http://localhost:3001');
}
void bootstrap();

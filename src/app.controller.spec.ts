import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('redirects a regular user to the user dashboard', () => {
      const req = { user: { role: 'user' } } as never;
      expect(appController.getHome(req)).toEqual({ url: '/dashboard' });
    });

    it('redirects an admin to the admin dashboard', () => {
      const req = { user: { role: 'admin' } } as never;
      expect(appController.getHome(req)).toEqual({ url: '/admin/dashboard' });
    });

    it('defaults to the user dashboard when not authenticated', () => {
      const req = {} as never;
      expect(appController.getHome(req)).toEqual({ url: '/dashboard' });
    });
  });
});

import { TestBed } from '@angular/core/testing';
import { appRoutes } from './app.routes';
import { authGuard, guestGuard } from './core/guards/authGuard';
import { ChatsResolver } from './chat.resolver';
import { provideRouter } from '@angular/router';
import { provideLocationMocks } from '@angular/common/testing';

describe('App Routes', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        provideRouter(appRoutes),
        provideLocationMocks(),
        ChatsResolver
      ]
    }).compileComponents();
  });

  it('should have redirect from "" to "lobby"', () => {
    const route = appRoutes.find(r => r.path === '');
    expect(route?.redirectTo).toBe('lobby');
    expect(route?.pathMatch).toBe('full');
  });

  it('should have login route protected by guestGuard', () => {
    const route = appRoutes.find(r => r.path === 'login');
    expect(route?.canActivate).toContain(guestGuard);
  });

  it('should have register route protected by guestGuard', () => {
    const route = appRoutes.find(r => r.path === 'register');
    expect(route?.canActivate).toContain(guestGuard);
  });

  it('should have lobby route protected by authGuard', () => {
    const route = appRoutes.find(r => r.path === 'lobby');
    expect(route?.canActivate).toContain(authGuard);
    expect(route?.resolve?.['ready']).toBe(ChatsResolver);
  });

  it('should have redirect to "lobby"', () => {
    const route = appRoutes.find(r => r.path === '**');
    expect(route?.redirectTo).toBe('lobby');
  });
});

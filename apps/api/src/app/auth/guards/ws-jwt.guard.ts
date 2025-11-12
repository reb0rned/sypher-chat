import { CanActivate, ExecutionContext, Injectable, Logger } from '@nestjs/common';
import { Socket } from 'socket.io';
import { TokenService } from '../services/token.service';
import { AuthErrorEvent, WS_AUTH_EVENTS } from '@chat/shared-types';

@Injectable()
export class WsJwtGuard implements CanActivate {
  private readonly logger = new Logger(WsJwtGuard.name);

  constructor(private tokenService: TokenService) { }

  canActivate(context: ExecutionContext): boolean {
    const client: Socket = context.switchToWs().getClient<Socket>();
    const authToken: string = client.handshake.auth?.token;

    if (!authToken) {
      this.handleAuthenticationFailure(client, 'No authentication token provided', WS_AUTH_EVENTS.UNAUTHORIZED);
      return false;
    }

    try {
      const payload = this.tokenService.verifyAccess(authToken);
      context.switchToHttp().getRequest().user = payload;
      client.data.user = payload;
      
      return true;
    } catch (error) {
      this.handleTokenVerificationError(client, error);
      return false;
    }
  }

  private handleTokenVerificationError(client: Socket, error: Error): void {
    this.logger.warn(`Token verification failed for client ${client.id}: ${error.message}`);

    const isTokenExpired = error.name === 'TokenExpiredError' || error.message?.includes('expired');
    const event = isTokenExpired ? WS_AUTH_EVENTS.TOKEN_EXPIRED : WS_AUTH_EVENTS.AUTH_ERROR;
    const message = isTokenExpired ? 'Token expired' : 'Invalid authentication token';

    this.handleAuthenticationFailure(client, message, event);
  }

  private handleAuthenticationFailure(client: Socket, message: string, event: string): void {
    const errorEvent: AuthErrorEvent = {
      error: message,
      timestamp: new Date().toISOString(),
      requiresReauth: true
    };

    client.emit(event, errorEvent);

    // Disconnect after a brief delay to allow the error event to be sent
    setTimeout(() => {
      if (client.connected) {
        client.disconnect(true);
      }
    }, 100);
  }
}
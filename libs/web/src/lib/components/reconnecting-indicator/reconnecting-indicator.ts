import { Component, inject } from "@angular/core";
import { SocketService } from "../../../../../../apps/web/src/app/core/services/socket";
import { AsyncPipe } from "@angular/common";


@Component({
    selector: 'app-reconnecting-indicator',
    imports: [AsyncPipe],
    templateUrl: './reconnecting-indicator.html',
    styleUrls: ['./reconnecting-indicator.scss'],
})
export class ReconnectingIndicator {
  private socketService = inject(SocketService)
  isReconnecting$ = this.socketService.isReconnecting$;
}
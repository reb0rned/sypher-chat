import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'apps/web/src/environments/environment';
import { GlobalSearchResult } from '@chat/shared-types';

@Injectable({ providedIn: 'root' })
export class SearchService {
  private http = inject(HttpClient);
  private backendUrl = environment.BACKEND_URL || 'http://localhost:3000';

  globalSearch(query: string): Observable<GlobalSearchResult> {
    const result = this.http.get<GlobalSearchResult>(`${this.backendUrl}/api/global-search/${query}`);
    result.subscribe(data => console.log(data));
    return result;
  }
}

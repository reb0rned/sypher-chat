import { HttpClient } from "@angular/common/http"
import { SearchService } from "./search"
import { TestBed } from "@angular/core/testing"
import { GlobalSearchResult } from "@chat/shared-types"
import { of } from "rxjs"

describe('SearchService', () => {
   let httpMock: Partial<HttpClient>
   let searchservice: SearchService

   beforeEach(() => {
      httpMock = {
         get: jest.fn()
      }
      
      TestBed.configureTestingModule({
         providers: [SearchService, { provide: HttpClient, useValue: httpMock}]
      })

      searchservice = TestBed.inject(SearchService)
   })

   it('should return global search result on req', () => {
      const mockResult: GlobalSearchResult = { users: [], groups: [] }
      httpMock.get = jest.fn().mockReturnValue(of(mockResult))

      searchservice.globalSearch('Hello').subscribe((res) => {
         expect(res).toEqual(mockResult)
         expect(httpMock).toHaveBeenCalledWith(
            expect.stringContaining('/api/global-search/')
         );
      })
   })
})
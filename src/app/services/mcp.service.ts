import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class McpService {
  private baseUrl = 'http://localhost:3000/api/mcp';

  // State
  private statusSubject = new BehaviorSubject<any>({ connected: false });
  public status$ = this.statusSubject.asObservable();

  private toolsSubject = new BehaviorSubject<any[]>([]);
  public tools$ = this.toolsSubject.asObservable();

  constructor(private http: HttpClient) {
    this.refreshStatus();
  }

  refreshStatus() {
    this.http.get(`${this.baseUrl}/status`).subscribe((res: any) => {
      this.statusSubject.next(res);
      if (res.connected) this.loadTools();
    });
  }

  connect(command: string, filePath: string[]): Observable<any> {
    return this.http.post(`${this.baseUrl}/connect`, {
      command,
      args: filePath
    });
  }

// src/app/services/mcp.service.ts

loadTools() {
  this.http.get<any>(`${this.baseUrl}/tools`).subscribe({
    next: (res) => {
      // If res is an array, use it. If it's a single object, wrap it in [].
      const toolsArray = Array.isArray(res) ? res : (res.tools ? res.tools : [res]);
      
      console.log('Processed Tools Array:', toolsArray);
      this.toolsSubject.next(toolsArray);
    },
    error: (err) => {
      console.error('Failed to load tools:', err);
      this.toolsSubject.next([]);
    }
  });
}

  callTool(name: string, args: any): Observable<any> {
  return this.http.post('http://localhost:3000/api/mcp/tools/call', { name, arguments: args });
}

  disconnect(): Observable<any> {
    return this.http.post(`${this.baseUrl}/disconnect`, {});
  }
}
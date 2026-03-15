import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ChatResponse {
  modelUsed: any;
  executedTools: any;
  answer: string;
  logs: any[];
}

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  // This points to your Node.js Bridge
  private readonly API_URL = 'http://localhost:3000/ask';

  constructor(private http: HttpClient) {}

  ask(prompt: string): Observable<ChatResponse> {
    return this.http.post<ChatResponse>(this.API_URL, { prompt });
  }
}
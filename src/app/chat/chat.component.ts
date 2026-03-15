import { Component, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatService } from '../services/chat.service';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.css']
})
export class ChatComponent implements AfterViewChecked {
  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;

  userInput: string = '';
  messages: any[] = [];
  isTyping: boolean = false;

  constructor(private chatService: ChatService) {}

  ngAfterViewChecked() { this.scrollToBottom(); }

  private scrollToBottom(): void {
    try {
      this.scrollContainer.nativeElement.scrollTop = this.scrollContainer.nativeElement.scrollHeight;
    } catch (err) {}
  }

  getTableHeaders(data: any): string[] {
    if (Array.isArray(data) && data.length > 0 && typeof data[0] === 'object') {
      return Object.keys(data[0]);
    }
    return [];
  }

  sendMessage() {
    if (!this.userInput.trim() || this.isTyping) return;

    const query = this.userInput;
    this.messages.push({ role: 'user', text: query, logs: [], executedTools: [] });
    this.userInput = '';
    this.isTyping = true;

    this.chatService.ask(query).subscribe({
      next: (res) => {
        const processedLogs = (res.logs || []).map((log: any) => {
          let parsed = null;
          try { parsed = JSON.parse(log.content); } catch (e) { parsed = log.content; }
          return { ...log, parsedContent: parsed };
        });

        this.messages.push({ 
          role: 'ai', 
          text: res.answer, 
          logs: processedLogs,
          executedTools: res.executedTools || [],
          model: res.modelUsed // <--- STORE THE MODEL NAME
        });
        this.isTyping = false;
      },
      error: () => { this.isTyping = false; }
    });
  }
}
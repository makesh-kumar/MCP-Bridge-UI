import { Component } from '@angular/core';
import { AsyncPipe, CommonModule } from '@angular/common';
import { McpConfigComponent } from './mcp-config/mcp-config.component';
// import { ChatComponent } from './chat/chat.component';
import { McpService } from './services/mcp.service';

@Component({
  selector: 'app-root',
  standalone: true,
  // We import the child components here so they can be used in the template
  imports: [
    CommonModule, 
    McpConfigComponent, 
    // ChatComponent,
    AsyncPipe,
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'mcp-agent-portal';

  // We inject the service here to control the visibility of the Chat UI
  // based on whether the MCP server is connected.
  constructor(public mcpService: McpService) {}
}
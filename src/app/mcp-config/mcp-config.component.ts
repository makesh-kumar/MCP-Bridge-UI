
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { McpService } from '../services/mcp.service';

@Component({
  selector: 'app-mcp-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './mcp-config.component.html',
  styleUrls: ['./mcp-config.component.css']
})
export class McpConfigComponent implements OnInit {
  // Inputs
  command = 'node';
  argsString = 'MCP/mcp-server.js'; // We'll split this string into an array
  
  // State
  selectedTool: any = null;
  toolArguments: string = '{}';
  executionResult: any = null;
  logs: any[] = [];

  constructor(public mcpService: McpService) {}

  ngOnInit() {
    this.mcpService.status$.subscribe(status => {
      if (status.connected) {
        this.mcpService.loadTools();
      }
    });
  }

  onToggleConnect() {
    const status = this.getSyncStatus();
    if (status.connected) {
      this.mcpService.disconnect().subscribe(() => this.mcpService.refreshStatus());
    } else {
      // Split args by space, but handle quoted strings if necessary
      const argsArray = this.argsString.split(' ').filter(a => a.trim() !== '');
      this.mcpService.connect(this.command, argsArray).subscribe({
        next: () => this.mcpService.refreshStatus(),
        error: (err) => alert('Connection Failed: ' + err.error.error)
      });
    }
  }

  selectTool(tool: any) {
    this.selectedTool = tool;
    // Pre-fill arguments based on schema
    this.toolArguments = JSON.stringify(this.generateDefaultArgs(tool.inputSchema), null, 2);
  }

// mcp-config.component.ts

executeTool() {
  try {
    const parsedArgs = JSON.parse(this.toolArguments);
    this.mcpService.callTool(this.selectedTool.name, parsedArgs).subscribe({
      next: (res) => {
        this.executionResult = res;
      },
      error: (err) => {
        this.executionResult = { error: "Tool execution failed", details: err };
      }
    });
  } catch (e) {
    alert("Invalid JSON in Arguments box!");
  }
}

  private getSyncStatus() {
    let s;
    this.mcpService.status$.subscribe(val => s = val).unsubscribe();
    return s || { connected: false };
  }

  private generateDefaultArgs(schema: any) {
    const obj: any = {};
    if (schema.properties) {
      Object.keys(schema.properties).forEach(key => obj[key] = "");
    }
    return obj;
  }
}
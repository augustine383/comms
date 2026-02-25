
'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Search, Send, Phone, User, Bot } from "lucide-react";

export default function InboxPage() {
  const [selectedChat, setSelectedChat] = useState<string | null>(null);

  const chats = [
    { id: '1', phone: '+1 555 0102', lastMsg: 'I am looking for a SUV', time: '2m ago', unread: true },
    { id: '2', phone: '+1 555 0105', lastMsg: 'When can I visit?', time: '15m ago', unread: false },
    { id: '3', phone: '+1 555 0108', lastMsg: 'Thanks for the info!', time: '1h ago', unread: false },
  ];

  const messages = [
    { id: '1', role: 'system', text: 'Hello! Welcome to Premium Motors. How can I help you today?', time: '10:00 AM' },
    { id: '2', role: 'user', text: 'Hi, I saw an ad for a Range Rover.', time: '10:01 AM' },
    { id: '3', role: 'system', text: 'Great choice! To give you the best options, what is your approximate budget?', time: '10:01 AM' },
    { id: '4', role: 'user', text: 'Around $80,000.', time: '10:05 AM' },
  ];

  return (
    <div className="flex h-[calc(100vh-2rem)] overflow-hidden">
      {/* Sidebar - Chat List */}
      <div className="w-80 border-r flex flex-col bg-card">
        <div className="p-4 border-b">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search conversations..." className="pl-8" />
          </div>
        </div>
        <ScrollArea className="flex-1">
          {chats.map((chat) => (
            <div 
              key={chat.id} 
              onClick={() => setSelectedChat(chat.id)}
              className={`p-4 border-b cursor-pointer transition-colors hover:bg-muted/50 ${selectedChat === chat.id ? 'bg-muted' : ''}`}
            >
              <div className="flex justify-between items-start mb-1">
                <p className="font-semibold text-sm">{chat.phone}</p>
                <span className="text-[10px] text-muted-foreground">{chat.time}</span>
              </div>
              <p className="text-xs text-muted-foreground line-clamp-1">{chat.lastMsg}</p>
            </div>
          ))}
        </ScrollArea>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-background">
        {selectedChat ? (
          <>
            <div className="p-4 border-b bg-card flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarFallback>{chats.find(c => c.id === selectedChat)?.phone.slice(-2)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{chats.find(c => c.id === selectedChat)?.phone}</p>
                  <p className="text-xs text-green-500 font-medium">Active Lead • High Intent</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="gap-2">
                  <Phone className="w-4 h-4" /> Call
                </Button>
                <Button size="sm">Takeover Bot</Button>
              </div>
            </div>

            <ScrollArea className="flex-1 p-6">
              <div className="space-y-4 max-w-3xl mx-auto">
                {messages.map((m) => (
                  <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] rounded-2xl p-4 shadow-sm ${
                      m.role === 'user' 
                      ? 'bg-primary text-primary-foreground rounded-tr-none' 
                      : 'bg-card border rounded-tl-none'
                    }`}>
                      <div className="flex items-center gap-2 mb-1">
                        {m.role === 'system' ? <Bot className="w-3 h-3" /> : <User className="w-3 h-3" />}
                        <span className="text-[10px] uppercase font-bold opacity-70">{m.role}</span>
                      </div>
                      <p className="text-sm">{m.text}</p>
                      <p className="text-[10px] mt-2 opacity-50 text-right">{m.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>

            <div className="p-4 border-t bg-card">
              <div className="flex gap-2 max-w-3xl mx-auto">
                <Input placeholder="Type a message to take over..." className="flex-1" />
                <Button size="icon">
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
              <MessageSquare className="w-8 h-8 text-muted-foreground" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Select a conversation</h3>
              <p className="text-sm text-muted-foreground">Choose a lead from the list to view their history and take over.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

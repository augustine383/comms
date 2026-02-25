
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Search, Send, Phone, User, Bot, Loader2 } from "lucide-react";
import { Lead, MessageRecord } from '@/lib/storage';
import { useToast } from "@/hooks/use-toast";

export default function InboxPage() {
  const { toast } = useToast();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetch('/api/leads')
      .then(res => res.json())
      .then(data => {
        setLeads(data);
        setLoadingLeads(false);
      });
  }, []);

  useEffect(() => {
    if (selectedLead) {
      setLoadingMsgs(true);
      fetch(`/api/messages/${selectedLead.phone_number}`)
        .then(res => res.json())
        .then(data => {
          setMessages(data);
          setLoadingMsgs(false);
        });
    }
  }, [selectedLead]);

  async function handleSend() {
    if (!selectedLead || !reply || sending) return;
    setSending(true);
    try {
      const res = await fetch(`/api/messages/${selectedLead.phone_number}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: reply })
      });
      if (res.ok) {
        const newMsg = await res.json();
        setMessages(prev => [...prev, newMsg]);
        setReply('');
      }
    } catch (err) {
      toast({ variant: "destructive", title: "Failed to send message" });
    } finally {
      setSending(false);
    }
  }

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
          {loadingLeads ? (
            <div className="p-8 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto opacity-20" /></div>
          ) : leads.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">No leads yet.</div>
          ) : (
            leads.map((lead) => (
              <div 
                key={lead.id} 
                onClick={() => setSelectedLead(lead)}
                className={`p-4 border-b cursor-pointer transition-colors hover:bg-muted/50 ${selectedLead?.id === lead.id ? 'bg-muted' : ''}`}
              >
                <div className="flex justify-between items-start mb-1">
                  <p className="font-semibold text-sm">{lead.phone_number}</p>
                  <span className="text-[10px] text-muted-foreground">
                    {new Date(lead.last_message_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                   <span className={`w-2 h-2 rounded-full ${lead.lead_score === 'HIGH' ? 'bg-accent' : 'bg-muted'}`} />
                   <p className="text-xs text-muted-foreground line-clamp-1">{lead.industry}</p>
                </div>
              </div>
            ))
          )}
        </ScrollArea>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-background">
        {selectedLead ? (
          <>
            <div className="p-4 border-b bg-card flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarFallback>{selectedLead.phone_number.slice(-2)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{selectedLead.phone_number}</p>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${selectedLead.lead_score === 'HIGH' ? 'bg-accent/20 text-accent' : 'bg-muted text-muted-foreground'}`}>
                      {selectedLead.lead_score} INTENT
                    </span>
                    <span className="text-[10px] text-green-500 font-medium">Active Lead</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="gap-2">
                  <Phone className="w-4 h-4" /> Call
                </Button>
                <Button size="sm" variant="secondary">Mark as Closed</Button>
              </div>
            </div>

            <ScrollArea className="flex-1 p-6">
              <div className="space-y-4 max-w-3xl mx-auto">
                {loadingMsgs ? (
                  <div className="py-20 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto opacity-10" /></div>
                ) : messages.length === 0 ? (
                  <div className="py-20 text-center text-muted-foreground italic">No message history available.</div>
                ) : (
                  messages.map((m) => (
                    <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-start' : 'justify-end'}`}>
                      <div className={`max-w-[75%] rounded-2xl p-4 shadow-sm ${
                        m.role === 'user' 
                        ? 'bg-card border rounded-tl-none' 
                        : 'bg-primary text-primary-foreground rounded-tr-none'
                      }`}>
                        <div className="flex items-center gap-2 mb-1">
                          {m.role === 'model' ? <Bot className="w-3 h-3" /> : <User className="w-3 h-3" />}
                          <span className="text-[10px] uppercase font-bold opacity-70">{m.role === 'model' ? 'AI Assistant' : 'Lead'}</span>
                        </div>
                        <p className="text-sm whitespace-pre-wrap">{m.content}</p>
                        <p className="text-[10px] mt-2 opacity-50 text-right">
                          {new Date(m.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>

            <div className="p-4 border-t bg-card">
              <form 
                className="flex gap-2 max-w-3xl mx-auto"
                onSubmit={(e) => { e.preventDefault(); handleSend(); }}
              >
                <Input 
                  placeholder="Type a message to take over from AI..." 
                  className="flex-1"
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  disabled={sending}
                />
                <Button size="icon" type="submit" disabled={sending || !reply}>
                  {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </Button>
              </form>
              <p className="text-[10px] text-center mt-2 text-muted-foreground">
                Replying will automatically switch this conversation to <b>Human Takeover</b> mode.
              </p>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
              <Bot className="w-8 h-8 text-muted-foreground" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Select a conversation</h3>
              <p className="text-sm text-muted-foreground">Choose a lead from the list to view their AI-handled history and take over.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

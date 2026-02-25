
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, TrendingUp, AlertCircle, CheckCircle2, Loader2, MessageSquare } from "lucide-react";
import { Lead } from '@/lib/storage';

export default function AdminDashboard() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/leads')
      .then(res => res.json())
      .then(data => {
        setLeads(data);
        setLoading(false);
      });
  }, []);

  const highIntentCount = leads.filter(l => l.lead_score === 'HIGH').length;
  const activeCount = leads.filter(l => l.status === 'OPEN').length;
  const recentLeads = leads.slice(0, 5).sort((a, b) => new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime());

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen">
        <Loader2 className="w-10 h-10 animate-spin text-primary opacity-20" />
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      <div>
        <h2 className="text-3xl font-headline font-bold text-foreground">Revenue Recovery Dashboard</h2>
        <p className="text-muted-foreground mt-1">Real-time lead qualification and automation monitoring.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Inbound</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{leads.length}</div>
            <p className="text-xs text-muted-foreground">Unique contacts recorded</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Intent Leads</CardTitle>
            <TrendingUp className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-accent">{highIntentCount}</div>
            <p className="text-xs text-muted-foreground">AI flagged for closing</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Conversations</CardTitle>
            <MessageSquare className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeCount}</div>
            <p className="text-xs text-muted-foreground">Open chat sequences</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alerts</CardTitle>
            <AlertCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{leads.filter(l => l.status === 'OPEN' && l.lead_score === 'HIGH').length}</div>
            <p className="text-xs text-muted-foreground">Urgent takeover needed</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="space-y-4">
               {recentLeads.length === 0 ? (
                 <p className="text-center py-8 text-muted-foreground text-sm italic">No lead activity yet. Send a message to your WhatsApp number!</p>
               ) : (
                 recentLeads.map((c, i) => (
                   <div key={i} className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors">
                     <div className="flex items-center gap-3">
                       <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center font-bold text-secondary-foreground">{c.phone_number.slice(-2)}</div>
                       <div>
                         <p className="font-medium text-sm">{c.phone_number}</p>
                         <p className="text-xs text-muted-foreground">{c.lead_score} Intent • {c.status}</p>
                       </div>
                     </div>
                     <span className="text-xs text-muted-foreground">{new Date(c.last_message_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                   </div>
                 ))
               )}
             </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Qualification Performance</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center border-2 border-dashed rounded-lg bg-muted/20">
            <div className="text-center space-y-2">
               <TrendingUp className="w-10 h-10 text-muted-foreground/30 mx-auto" />
               <p className="text-muted-foreground text-sm italic">Qualification metrics will appear here after more leads arrive.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

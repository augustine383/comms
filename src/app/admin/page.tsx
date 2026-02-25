
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, TrendingUp, AlertCircle, CheckCircle2, Loader2, MessageSquare, Calendar, Zap, ArrowRight, Send, Phone } from "lucide-react";
import { Lead } from '@/lib/storage';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { triggerTestMessage } from '@/app/lib/actions';
import { useToast } from '@/hooks/use-toast';

export default function AdminDashboard() {
  const { toast } = useToast();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [testPhone, setTestPhone] = useState('');
  const [triggering, setTriggering] = useState(false);

  useEffect(() => {
    fetch('/api/leads')
      .then(res => res.json())
      .then(data => {
        setLeads(data);
        setLoading(false);
      });
  }, []);

  async function handleTriggerTest() {
    if (!testPhone) return;
    setTriggering(true);
    try {
      const result = await triggerTestMessage(testPhone);
      if (result.success) {
        toast({ title: "Test Sent!", description: "Check your WhatsApp for the message." });
      } else {
        toast({ variant: "destructive", title: "Send Failed", description: "Check your Unipile API settings." });
      }
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: "Something went wrong." });
    } finally {
      setTriggering(false);
    }
  }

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
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-headline font-bold text-foreground">Real Estate Sales Brain</h2>
          <p className="text-muted-foreground mt-1">Real-time buyer qualification and viewing appointment monitoring.</p>
        </div>
        <Link href="/admin/config">
          <Button className="gap-2">
            <Zap className="w-4 h-4" /> Create New Flow
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Connection Status / Setup Checklist */}
        <Card className="lg:col-span-2 border-accent/30 bg-accent/5">
          <CardHeader>
            <CardTitle className="text-accent text-lg flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Quick Start: Getting your first lead
            </CardTitle>
            <CardDescription>Follow these simple steps to go live.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm">
                <span className="w-6 h-6 rounded-full bg-accent text-white flex items-center justify-center text-xs">1</span>
                Connect WhatsApp
              </div>
              <p className="text-xs text-muted-foreground">Add your Unipile API Key and Account ID in the settings.</p>
              <Link href="/admin/settings" className="text-xs text-accent font-medium hover:underline inline-flex items-center gap-1">
                Go to Settings <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm">
                <span className="w-6 h-6 rounded-full bg-accent text-white flex items-center justify-center text-xs">2</span>
                Set Webhook
              </div>
              <p className="text-xs text-muted-foreground">Copy the Callback URL from Settings into your Unipile Webhooks.</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm">
                <span className="w-6 h-6 rounded-full bg-accent text-white flex items-center justify-center text-xs">3</span>
                Send a Message
              </div>
              <p className="text-xs text-muted-foreground">Message your connected number <b>from a different phone</b> to start.</p>
            </div>
          </CardContent>
        </Card>

        {/* Manual Trigger Tool */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Send className="w-4 h-4" />
              Manual Trigger Tool
            </CardTitle>
            <CardDescription className="text-xs">Send a test message to verify your connection.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-1">
              <div className="relative">
                <Phone className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Recipient Number (e.g. 123456789)" 
                  className="pl-9 h-9 text-xs"
                  value={testPhone}
                  onChange={(e) => setTestPhone(e.target.value)}
                />
              </div>
            </div>
            <Button 
              className="w-full h-9 text-xs gap-2" 
              onClick={handleTriggerTest}
              disabled={triggering || !testPhone}
            >
              {triggering ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              Send Test Message
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New Inquiries</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{leads.length}</div>
            <p className="text-xs text-muted-foreground">Unique buyer contacts</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Serious Buyers</CardTitle>
            <TrendingUp className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-accent">{highIntentCount}</div>
            <p className="text-xs text-muted-foreground">AI flagged for closing</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Chats</CardTitle>
            <MessageSquare className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeCount}</div>
            <p className="text-xs text-muted-foreground">Qualification in progress</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Viewings</CardTitle>
            <Calendar className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">Scheduled for this week</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Recent Buyer Activity</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="space-y-4">
               {recentLeads.length === 0 ? (
                 <p className="text-center py-8 text-muted-foreground text-sm italic">No buyer activity yet. Your WhatsApp bot is ready to listen.</p>
               ) : (
                 recentLeads.map((c, i) => (
                   <div key={i} className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors">
                     <div className="flex items-center gap-3">
                       <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center font-bold text-secondary-foreground">{c.phone_number.slice(-2)}</div>
                       <div>
                         <p className="font-medium text-sm">{c.phone_number}</p>
                         <p className="text-xs text-muted-foreground">{c.lead_score} Intent • Budget: {c.answers.budget || 'Pending'}</p>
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
            <CardTitle className="font-headline">Qualification Efficiency</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center border-2 border-dashed rounded-lg bg-muted/20">
            <div className="text-center space-y-2">
               <TrendingUp className="w-10 h-10 text-muted-foreground/30 mx-auto" />
               <p className="text-muted-foreground text-sm italic">Conversion metrics will appear here after qualification.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

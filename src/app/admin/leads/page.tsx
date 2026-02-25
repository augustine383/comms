'use client';

import { useState, useEffect } from 'react';
import { Lead } from '@/lib/storage';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Phone, MessageSquare, Calendar, Zap, Loader2 } from "lucide-react";
import { updateLeadStatus } from '@/app/lib/actions';

export default function LeadsPage() {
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

  const getScoreColor = (score: string) => {
    switch (score) {
      case 'HIGH': return 'bg-accent/10 text-accent border-accent/20';
      case 'MEDIUM': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'LOW': return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-headline font-bold text-foreground">Leads Management</h2>
          <p className="text-muted-foreground mt-1">Track and manage your automated WhatsApp qualifications.</p>
        </div>
        <Button variant="outline" size="sm" className="gap-2" onClick={() => fetch('/api/cron/follow-up').then(() => alert('Follow-ups triggered!'))}>
          <Zap className="w-4 h-4" /> Trigger Follow-ups
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Leads</CardTitle>
          <CardDescription>A list of all users who have interacted with your bot.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="h-24 flex items-center justify-center">
              <Loader2 className="animate-spin text-primary" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Contact</TableHead>
                  <TableHead>Industry</TableHead>
                  <TableHead>AI Score</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Stage</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leads.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                      No leads found yet. Start sending traffic to your WhatsApp!
                    </TableCell>
                  </TableRow>
                ) : (
                  leads.map((lead) => (
                    <TableRow key={lead.id}>
                      <TableCell className="font-medium">
                        <div className="flex flex-col">
                          <span className="flex items-center gap-2">
                            <Phone className="w-3 h-3 text-muted-foreground" />
                            {lead.phone_number}
                          </span>
                          <span className="text-[10px] text-muted-foreground mt-1">
                            Added {new Date(lead.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>{lead.industry}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={`${getScoreColor(lead.lead_score)} font-bold`}>
                          {lead.lead_score}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{lead.status}</Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        Follow-up: {lead.follow_up_stage}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => updateLeadStatus(lead.phone_number, 'CONTACTED')}>
                              Mark as Contacted
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => updateLeadStatus(lead.phone_number, 'CLOSED')}>
                              Mark as Closed
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive">
                              Mark as Lost
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

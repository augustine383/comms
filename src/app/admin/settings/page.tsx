'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Save, ExternalLink, Info, CheckCircle2, Loader2, Copy, HelpCircle, Terminal } from "lucide-react";
import { getSettings, saveSettings } from '@/app/lib/actions';
import { useToast } from "@/hooks/use-toast";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export default function SettingsPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [config, setConfig] = useState({
    unipileApiKey: '',
    unipileAccountId: '',
    unipileBaseUrl: 'https://api25.unipile.com:15535/api/v1'
  });

  useEffect(() => {
    getSettings().then(data => {
      setConfig(data);
      setLoading(false);
    });
  }, []);

  async function handleSave() {
    setSaving(true);
    try {
      await saveSettings(config);
      toast({ title: "Settings Updated", description: "Your API configuration has been saved." });
    } catch (err) {
      toast({ variant: "destructive", title: "Update failed", description: "Check your inputs." });
    } finally {
      setSaving(false);
    }
  }

  const webhookUrl = typeof window !== 'undefined' ? `${window.location.origin}/api/webhook/unipile` : 'Loading...';

  const copyToClipboard = () => {
    navigator.clipboard.writeText(webhookUrl);
    toast({ title: "Copied!", description: "Callback URL copied to clipboard." });
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin opacity-20" />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-headline font-bold text-foreground">Connection Settings</h2>
        <p className="text-muted-foreground mt-1">Connect your WhatsApp to the AI Sales Brain using Unipile.</p>
      </div>

      <div className="grid gap-8 grid-cols-1 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Unipile API Credentials
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger>
                      <HelpCircle className="w-4 h-4 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="w-64 text-xs">These credentials allow your app to send messages. Find them in your Unipile Dashboard under Settings &gt; API Keys.</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </CardTitle>
              <CardDescription>Enter your credentials to enable real-time messaging.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label htmlFor="apiKey">API Key</Label>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="w-3 h-3 text-muted-foreground cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="w-64 text-xs">A long secret code that identifies your Unipile account. Found in Unipile Settings &gt; API Keys.</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                <Input 
                  id="apiKey" 
                  type="password"
                  placeholder="Zsqk1hir.75x8P..." 
                  value={config.unipileApiKey}
                  onChange={(e) => setConfig({...config, unipileApiKey: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label htmlFor="accountId">Account ID</Label>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="w-3 h-3 text-muted-foreground cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="w-64 text-xs">The ID of your connected WhatsApp number. You get this after scanning the QR code in the Unipile Accounts tab.</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                <Input 
                  id="accountId" 
                  placeholder="e.g. w_abc123..." 
                  value={config.unipileAccountId}
                  onChange={(e) => setConfig({...config, unipileAccountId: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label htmlFor="baseUrl">API Base URL</Label>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="w-3 h-3 text-muted-foreground cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="w-64 text-xs">The address of your regional Unipile server. For your instance, use: https://api25.unipile.com:15535/api/v1</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                <Input 
                  id="baseUrl" 
                  value={config.unipileBaseUrl}
                  onChange={(e) => setConfig({...config, unipileBaseUrl: e.target.value})}
                />
              </div>
              <Button onClick={handleSave} disabled={saving} className="gap-2 w-full sm:w-auto">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Connection
              </Button>
            </CardContent>
          </Card>

          <Card className="border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="text-primary flex items-center gap-2">
                <Terminal className="w-5 h-5" />
                Step 2: The Webhook Callback URL
              </CardTitle>
              <CardDescription className="text-primary/80">
                A webhook is an automatic listener. When someone messages your WhatsApp, Unipile will "call" this URL to tell our AI about it.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm">Copy the <b>Callback URL</b> below and paste it into the <b>"Webhook URL"</b> field in your Unipile dashboard.</p>
              <div className="flex items-center gap-2">
                <div className="flex-1 p-3 bg-white border rounded font-mono text-xs break-all shadow-sm select-all">
                  {webhookUrl}
                </div>
                <Button variant="outline" size="icon" onClick={copyToClipboard} className="shrink-0">
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
              <Alert variant="default" className="bg-white border-blue-200">
                <Info className="h-4 w-4" />
                <AlertTitle className="text-blue-700">Important</AlertTitle>
                <AlertDescription className="text-blue-600 text-xs">
                  In Unipile, make sure to enable the <b>message.created</b> event for this webhook. This is what triggers the AI response.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="bg-muted/30">
            <CardHeader>
              <CardTitle className="text-sm">Setup Checklist</CardTitle>
            </CardHeader>
            <CardContent className="text-xs space-y-4">
              <div className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                <p>Create account at <a href="https://unipile.com" target="_blank" className="text-primary underline inline-flex items-center gap-1">unipile.com <ExternalLink className="w-2 h-2" /></a></p>
              </div>
              <div className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                <p>Get your <b>API Key</b> from Settings.</p>
              </div>
              <div className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                <p>Connect WhatsApp (Scan QR code in Unipile).</p>
              </div>
              <div className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                <p>Paste the <b>Callback URL</b> into Unipile Webhooks.</p>
              </div>
              <div className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                <p>Enable <b>message.created</b> event.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

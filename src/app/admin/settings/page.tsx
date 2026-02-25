
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Save, ExternalLink, Info, CheckCircle2, Loader2, Copy } from "lucide-react";
import { getSettings, saveSettings } from '@/app/lib/actions';
import { useToast } from "@/hooks/use-toast";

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
    toast({ title: "Copied!", description: "Webhook URL copied to clipboard." });
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin opacity-20" />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-headline font-bold text-foreground">Channel Settings</h2>
        <p className="text-muted-foreground mt-1">Connect your WhatsApp number via Unipile to start automating sales.</p>
      </div>

      <div className="grid gap-8 grid-cols-1 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Unipile Connection</CardTitle>
              <CardDescription>Enter your credentials to enable real messaging.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="apiKey">API Key</Label>
                <Input 
                  id="apiKey" 
                  type="password"
                  placeholder="Zsqk1hir.75x8P..." 
                  value={config.unipileApiKey}
                  onChange={(e) => setConfig({...config, unipileApiKey: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="accountId">Account ID</Label>
                <Input 
                  id="accountId" 
                  placeholder="The ID of your connected WhatsApp account" 
                  value={config.unipileAccountId}
                  onChange={(e) => setConfig({...config, unipileAccountId: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="baseUrl">API Base URL</Label>
                <Input 
                  id="baseUrl" 
                  value={config.unipileBaseUrl}
                  onChange={(e) => setConfig({...config, unipileBaseUrl: e.target.value})}
                />
              </div>
              <Button onClick={handleSave} disabled={saving} className="gap-2">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Connection Settings
              </Button>
            </CardContent>
          </Card>

          <Alert className="bg-primary/5 border-primary/20">
            <Info className="h-4 w-4 text-primary" />
            <AlertTitle>Webhook Configuration</AlertTitle>
            <AlertDescription className="space-y-4 pt-2">
              <p>To receive messages in real-time, copy the URL below and set it as the <b>Callback URL</b> in your Unipile dashboard for the <code>message.created</code> event.</p>
              <div className="flex items-center gap-2">
                <div className="flex-1 p-3 bg-muted rounded font-mono text-xs break-all border">
                  {webhookUrl}
                </div>
                <Button variant="outline" size="icon" onClick={copyToClipboard}>
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        </div>

        <div className="space-y-6">
          <Card className="bg-muted/30">
            <CardHeader>
              <CardTitle className="text-sm">Setup Guide</CardTitle>
            </CardHeader>
            <CardContent className="text-xs space-y-4">
              <div className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                <p>Create a Unipile account at <a href="https://unipile.com" target="_blank" className="text-primary underline flex items-center gap-1">unipile.com <ExternalLink className="w-2 h-2" /></a></p>
              </div>
              <div className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                <p>Go to <b>Settings &gt; API Keys</b> and generate a new key.</p>
              </div>
              <div className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                <p>Connect your WhatsApp account in Unipile by scanning the QR code.</p>
              </div>
              <div className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                <p>Go to <b>Webhooks</b> and create a new webhook using the URL on the left.</p>
              </div>
              <div className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                <p>Select the <b>message.created</b> event to trigger your AI Brain.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

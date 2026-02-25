
'use client';

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Wand2, Plus, Save, Trash2, Bot } from "lucide-react";
import { aiAssistedConfiguration } from '@/ai/flows/ai-assisted-configuration-flow';
import { useToast } from "@/hooks/use-toast";
import { saveIndustryConfig } from '@/app/lib/actions';

export default function FlowConfigPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [businessName, setBusinessName] = useState('Elite Realty Group');
  const [description, setDescription] = useState('A real estate agency that needs to qualify buyers based on their budget range, payment method (cash or mortgage), and move-in timeline.');
  const [generatedConfig, setGeneratedConfig] = useState<any>(null);

  async function handleGenerate() {
    if (!businessName || !description) return;
    setLoading(true);
    try {
      const result = await aiAssistedConfiguration({ businessName, industryDescription: description });
      setGeneratedConfig({
        ...result,
        id: Math.random().toString(36).substr(2, 9),
        businessName: businessName
      });
      toast({ title: "Real Estate Flow Generated!", description: "Review and activate your buyer qualification sequence." });
    } catch (err) {
      toast({ variant: "destructive", title: "Generation failed", description: "Please try again." });
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!generatedConfig) return;
    setSaving(true);
    try {
      await saveIndustryConfig(generatedConfig);
      toast({ title: "Config Saved", description: "Your real estate sales assistant is now active." });
    } catch (err) {
      toast({ variant: "destructive", title: "Save failed", description: "Could not persist config." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-headline font-bold text-foreground">AI Assisted Flow Builder</h2>
        <p className="text-muted-foreground mt-1">Define your real estate business and let AI create the perfect qualification flow.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="md:col-span-1 h-fit">
          <CardHeader>
            <CardTitle>Generator</CardTitle>
            <CardDescription>Input your agency details.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Agency Name</Label>
              <Input 
                placeholder="e.g. Dream Homes Realty" 
                value={businessName} 
                onChange={(e) => setBusinessName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Focus Description</Label>
              <Textarea 
                placeholder="Describe what properties you sell and what buyer info you need..." 
                className="h-32"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <Button className="w-full gap-2" onClick={handleGenerate} disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
              Generate Flow
            </Button>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Qualification Sequence Preview</CardTitle>
              <CardDescription>Structured AI flow for Real Estate automation.</CardDescription>
            </div>
            {generatedConfig && (
              <Button onClick={handleSave} disabled={saving} variant="default" size="sm" className="gap-2">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Config
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {generatedConfig ? (
              <div className="space-y-6">
                <div>
                  <h4 className="font-medium mb-3 text-sm text-muted-foreground uppercase tracking-wider">Buyer Qualification Questions</h4>
                  <div className="space-y-3">
                    {generatedConfig.questions.map((q: any, i: number) => (
                      <div key={i} className="p-4 rounded-lg border bg-muted/30 group relative">
                        <p className="font-medium text-sm text-primary mb-1">{q.questionText}</p>
                        <div className="flex gap-2">
                          <span className="text-xs px-2 py-1 bg-secondary rounded">{q.type}</span>
                          {q.options && <span className="text-xs text-muted-foreground">{q.options.length} options</span>}
                        </div>
                        <Button variant="ghost" size="icon" className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    ))}
                    <Button variant="ghost" className="w-full border-dashed border-2 py-6 gap-2">
                      <Plus className="w-4 h-4" /> Add Question
                    </Button>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3 text-sm text-muted-foreground uppercase tracking-wider">Buyer Intent Rules</h4>
                  <div className="space-y-2">
                    {generatedConfig.leadScoringRules.map((rule: any, i: number) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-lg border">
                        <div className="text-sm">
                          <span className="font-mono text-xs text-muted-foreground">{rule.condition}</span>
                          <p>{rule.description}</p>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded font-bold ${rule.score === 'HIGH' ? 'bg-accent/20 text-accent' : 'bg-muted text-muted-foreground'}`}>
                          {rule.score}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3 text-sm text-muted-foreground uppercase tracking-wider">Follow-up Recovery</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {generatedConfig.followUpMessages.map((msg: any, i: number) => (
                      <div key={i} className="p-3 rounded-lg border bg-accent/5">
                        <p className="text-xs font-bold mb-1">STAGE {msg.stage} ({msg.delayHours}h)</p>
                        <p className="text-xs line-clamp-2 italic">"{msg.message}"</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-center space-y-3 border-2 border-dashed rounded-xl">
                <Bot className="w-12 h-12 text-muted-foreground/30" />
                <p className="text-muted-foreground max-w-xs">No configuration generated yet. Define your agency details on the left to start.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

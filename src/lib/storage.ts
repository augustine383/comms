
/**
 * @fileOverview A lightweight storage utility that simulates a database using local JSON files.
 */

import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'data');

if (!fs.existsSync(DB_PATH)) {
  fs.mkdirSync(DB_PATH, { recursive: true });
}

const COLLECTIONS = {
  LEADS: 'leads.json',
  CONVERSATIONS: 'conversations.json',
  CONFIGS: 'configs.json',
  MESSAGES: 'messages.json',
  SETTINGS: 'settings.json',
};

function readCollection<T>(name: keyof typeof COLLECTIONS): T[] {
  const filePath = path.join(DB_PATH, COLLECTIONS[name]);
  if (!fs.existsSync(filePath)) return [];
  try {
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function writeCollection<T>(name: keyof typeof COLLECTIONS, data: T[]) {
  const filePath = path.join(DB_PATH, COLLECTIONS[name]);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

export type Lead = {
  id: string;
  phone_number: string;
  industry: string;
  answers: Record<string, any>;
  lead_score: 'HIGH' | 'MEDIUM' | 'LOW' | 'PENDING';
  status: 'OPEN' | 'CONTACTED' | 'CLOSED' | 'LOST';
  last_message_at: string;
  follow_up_stage: number;
  created_at: string;
};

export type Conversation = {
  phone_number: string;
  current_state: 'START' | 'AI_CHAT' | 'HUMAN_TAKEOVER' | string;
  last_updated: string;
};

export type MessageRecord = {
  id: string;
  phone_number: string;
  role: 'user' | 'model' | 'system';
  content: string;
  timestamp: string;
};

export type IndustryConfig = {
  id: string;
  businessName: string;
  industry: string;
  questions: any[];
  leadScoringRules: any[];
  followUpMessages: any[];
  confirmationMessage: string;
};

export type AppSettings = {
  unipileApiKey: string;
  unipileAccountId: string;
  unipileBaseUrl: string;
};

export const Storage = {
  getLeads: () => readCollection<Lead>('LEADS'),
  saveLead: (lead: Lead) => {
    const leads = readCollection<Lead>('LEADS');
    const index = leads.findIndex(l => l.phone_number === lead.phone_number);
    if (index >= 0) {
      leads[index] = lead;
    } else {
      leads.push(lead);
    }
    writeCollection('LEADS', leads);
  },
  
  getConversation: (phoneNumber: string) => {
    return readCollection<Conversation>('CONVERSATIONS').find(c => c.phone_number === phoneNumber);
  },
  saveConversation: (conv: Conversation) => {
    const convs = readCollection<Conversation>('CONVERSATIONS');
    const index = convs.findIndex(c => c.phone_number === conv.phone_number);
    if (index >= 0) {
      convs[index] = conv;
    } else {
      convs.push(conv);
    }
    writeCollection('CONVERSATIONS', convs);
  },

  getConfigs: () => readCollection<IndustryConfig>('CONFIGS'),
  saveConfig: (config: IndustryConfig) => {
    const configs = readCollection<IndustryConfig>('CONFIGS');
    const index = configs.findIndex(c => c.id === config.id);
    if (index >= 0) {
      configs[index] = config;
    } else {
      configs.push(config);
    }
    writeCollection('CONFIGS', configs);
  },
  deleteConfig: (id: string) => {
    const configs = readCollection<IndustryConfig>('CONFIGS');
    writeCollection('CONFIGS', configs.filter(c => c.id !== id));
  },

  getMessages: (phoneNumber?: string) => {
    const messages = readCollection<MessageRecord>('MESSAGES');
    if (phoneNumber) {
      return messages.filter(m => m.phone_number === phoneNumber);
    }
    return messages;
  },
  saveMessage: (msg: Omit<MessageRecord, 'id' | 'timestamp'>) => {
    const messages = readCollection<MessageRecord>('MESSAGES');
    const newMsg: MessageRecord = {
      ...msg,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString()
    };
    messages.push(newMsg);
    writeCollection('MESSAGES', messages);
    return newMsg;
  },

  getSettings: (): AppSettings => {
    const settings = readCollection<AppSettings>('SETTINGS');
    // Using the user-provided regional API endpoint as default
    return settings[0] || {
      unipileApiKey: '',
      unipileAccountId: '',
      unipileBaseUrl: 'https://api25.unipile.com:15535/api/v1'
    };
  },
  saveSettings: (settings: AppSettings) => {
    writeCollection('SETTINGS', [settings]);
  }
};

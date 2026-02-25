'use server';

import { Storage, IndustryConfig, Lead, AppSettings } from '@/lib/storage';
import { revalidatePath } from 'next/cache';
import { UnipileClient } from '@/lib/unipile';

export async function saveIndustryConfig(config: IndustryConfig) {
  Storage.saveConfig(config);
  revalidatePath('/admin/config');
}

export async function updateLeadStatus(phoneNumber: string, status: Lead['status']) {
  const leads = Storage.getLeads();
  const lead = leads.find(l => l.phone_number === phoneNumber);
  if (lead) {
    lead.status = status;
    Storage.saveLead(lead);
    revalidatePath('/admin/leads');
  }
}

export async function deleteIndustryConfig(id: string) {
  Storage.deleteConfig(id);
  revalidatePath('/admin/config');
}

export async function sendManualMessage(phoneNumber: string, content: string) {
  // Send via Unipile
  await UnipileClient.sendMessage(phoneNumber, content);

  // Save to history
  Storage.saveMessage({
    phone_number: phoneNumber,
    role: 'model',
    content: content
  });

  // Mark as Human Takeover
  Storage.saveConversation({
    phone_number: phoneNumber,
    current_state: 'HUMAN_TAKEOVER',
    last_updated: new Date().toISOString()
  });

  revalidatePath('/admin/messages');
}

export async function getSettings() {
  return Storage.getSettings();
}

export async function saveSettings(settings: AppSettings) {
  Storage.saveSettings(settings);
  revalidatePath('/admin/settings');
}

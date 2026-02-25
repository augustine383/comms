
'use server';

import { Storage, IndustryConfig, Lead } from '@/lib/storage';
import { revalidatePath } from 'next/cache';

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

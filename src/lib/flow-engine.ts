
import { Storage, Lead, Conversation, IndustryConfig } from './storage';
import { UnipileClient } from './unipile';
import { freeTextInquiryInterpretation } from '@/ai/flows/free-text-inquiry-interpretation-flow';

/**
 * @fileOverview Manages the logic of user interactions, state transitions, and scoring.
 */

export const FlowEngine = {
  handleInbound: async (phoneNumber: string, message: string) => {
    const config = Storage.getConfigs()[0]; // Default to first available industry config for MVP
    if (!config) return;

    let conversation = Storage.getConversation(phoneNumber);
    let lead = Storage.getLeads().find(l => l.phone_number === phoneNumber);

    if (!conversation) {
      // Step 1: Greeting
      await FlowEngine.initConversation(phoneNumber, config);
      return;
    }

    // Process based on state
    const state = conversation.current_state;
    
    if (state === 'START') {
      const choice = parseInt(message.trim());
      if (choice === 1) {
        await FlowEngine.askQuestion(phoneNumber, config, 0);
      } else if (choice === 2) {
        await UnipileClient.sendMessage(phoneNumber, `Our pricing starts from $500. A specialist will call you soon.`);
        await FlowEngine.setHumanTakeover(phoneNumber);
      } else {
        await UnipileClient.sendMessage(phoneNumber, `One moment, connecting you to sales.`);
        await FlowEngine.setHumanTakeover(phoneNumber);
      }
    } else if (state.startsWith('ASK_')) {
      const qIndex = parseInt(state.split('_')[1]);
      const question = config.questions[qIndex];
      
      // Store answer
      if (!lead) {
        lead = FlowEngine.createLead(phoneNumber, config.industry);
      }
      lead.answers[question.id] = message;
      lead.last_message_at = new Date().toISOString();
      Storage.saveLead(lead);

      // Next step
      if (qIndex + 1 < config.questions.length) {
        await FlowEngine.askQuestion(phoneNumber, config, qIndex + 1);
      } else {
        await FlowEngine.completeQualification(phoneNumber, lead, config);
      }
    } else {
      // Already qualified or human takeover - could use AI to fallback
      const interpretation = await freeTextInquiryInterpretation({ message });
      if (interpretation.action === 'summarize_for_human') {
        await UnipileClient.sendMessage(phoneNumber, interpretation.responseToUser);
        // Notify admin with summary
      }
    }
  },

  initConversation: async (phoneNumber: string, config: IndustryConfig) => {
    const greeting = `Thank you for contacting ${config.businessName}. To assist you quickly, please choose:\n1️⃣ View options\n2️⃣ Get pricing\n3️⃣ Speak to sales`;
    await UnipileClient.sendMessage(phoneNumber, greeting);
    Storage.saveConversation({
      phone_number: phoneNumber,
      current_state: 'START',
      last_updated: new Date().toISOString()
    });
  },

  askQuestion: async (phoneNumber: string, config: IndustryConfig, index: number) => {
    const question = config.questions[index];
    let text = question.questionText;
    if (question.type === 'multiple-choice' && question.options) {
      text += '\n' + question.options.map((opt: string, i: number) => `${i + 1}. ${opt}`).join('\n');
    }
    await UnipileClient.sendMessage(phoneNumber, text);
    Storage.saveConversation({
      phone_number: phoneNumber,
      current_state: `ASK_${index}`,
      last_updated: new Date().toISOString()
    });
  },

  completeQualification: async (phoneNumber: string, lead: Lead, config: IndustryConfig) => {
    // Lead Scoring
    let score: 'HIGH' | 'MEDIUM' | 'LOW' = 'LOW';
    for (const rule of config.leadScoringRules) {
      // Simplified rule evaluation for MVP (should use an eval or logic parser)
      // e.g. rule.condition might be "budget >= 80000"
      // For demo, we mark HIGH if certain keywords or options are met
      if (lead.answers['budget'] && (lead.answers['budget'].includes('Above') || lead.answers['budget'].includes('80k'))) {
        score = 'HIGH';
      }
    }
    
    lead.lead_score = score;
    lead.status = 'OPEN';
    Storage.saveLead(lead);
    
    await UnipileClient.sendMessage(phoneNumber, config.confirmationMessage);
    
    Storage.saveConversation({
      phone_number: phoneNumber,
      current_state: 'QUALIFIED',
      last_updated: new Date().toISOString()
    });

    if (score === 'HIGH') {
      // Alert Admin
      console.log(`[ALERT] HIGH INTENT LEAD: ${phoneNumber}`);
    }
  },

  setHumanTakeover: async (phoneNumber: string) => {
    Storage.saveConversation({
      phone_number: phoneNumber,
      current_state: 'HUMAN_TAKEOVER',
      last_updated: new Date().toISOString()
    });
  },

  createLead: (phoneNumber: string, industry: string): Lead => ({
    id: Math.random().toString(36).substr(2, 9),
    phone_number: phoneNumber,
    industry,
    answers: {},
    lead_score: 'PENDING',
    status: 'OPEN',
    last_message_at: new Date().toISOString(),
    follow_up_stage: 0,
    created_at: new Date().toISOString()
  })
};

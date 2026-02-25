import { Storage, Lead, Conversation, IndustryConfig } from './storage';
import { UnipileClient } from './unipile';
import { conversationalSalesBrain } from '@/ai/flows/conversational-sales-flow';

/**
 * @fileOverview Manages the hybrid logic of user interactions: 
 * Rule-based for structured options, Gemini-powered for everything else.
 */

export const FlowEngine = {
  handleInbound: async (phoneNumber: string, message: string) => {
    const configs = Storage.getConfigs();
    const config = configs[0]; // MVP: Use first active config
    if (!config) return;

    let conversation = Storage.getConversation(phoneNumber);
    let lead = Storage.getLeads().find(l => l.phone_number === phoneNumber);

    // Initial Greeting
    if (!conversation) {
      await FlowEngine.initConversation(phoneNumber, config);
      return;
    }

    // Hybrid Logic
    const isSelection = /^[1-3]$/.test(message.trim());
    
    if (isSelection && conversation.current_state === 'START') {
      const choice = message.trim();
      if (choice === '1') {
        await FlowEngine.askQuestion(phoneNumber, config, 0);
      } else {
        await UnipileClient.sendMessage(phoneNumber, `Connecting you to a specialist. They will be with you shortly.`);
        await FlowEngine.setHumanTakeover(phoneNumber);
      }
      return;
    }

    // AI BRAIN: Handle free text, objections, and qualification
    try {
      // Mock history for MVP (in prod, fetch from a messages collection)
      const history: any[] = [{ role: 'model', message: 'Hello! How can I help?' }];
      
      const brainOutput = await conversationalSalesBrain({
        businessName: config.businessName,
        industry: config.industry,
        conversationHistory: history,
        userMessage: message,
        qualificationQuestions: config.questions.map((q: any) => ({ id: q.id, text: q.questionText })),
        alreadyCapturedData: lead?.answers || {},
      });

      // Update Lead Data
      if (!lead) lead = FlowEngine.createLead(phoneNumber, config.industry);
      
      lead.answers = { ...lead.answers, ...brainOutput.extractedData };
      lead.lead_score = brainOutput.intentScore;
      lead.last_message_at = new Date().toISOString();
      Storage.saveLead(lead);

      // Send AI Response
      await UnipileClient.sendMessage(phoneNumber, brainOutput.replyText);

      // State Management
      if (brainOutput.suggestedAction === 'HUMAN_TAKEOVER' || brainOutput.intentScore === 'HIGH') {
        await FlowEngine.setHumanTakeover(phoneNumber);
        console.log(`[ALERT] HIGH INTENT LEAD: ${phoneNumber}`);
      } else {
        Storage.saveConversation({
          phone_number: phoneNumber,
          current_state: 'AI_CHAT',
          last_updated: new Date().toISOString()
        });
      }

    } catch (error) {
      console.error('AI Brain Error:', error);
      await UnipileClient.sendMessage(phoneNumber, "I'm sorry, I'm having a bit of trouble. A human representative will be with you shortly.");
      await FlowEngine.setHumanTakeover(phoneNumber);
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


import { Storage, Lead, IndustryConfig } from './storage';
import { UnipileClient } from './unipile';
import { conversationalSalesBrain } from '@/ai/flows/conversational-sales-flow';

/**
 * @fileOverview Manages the hybrid logic of user interactions: 
 * Rule-based for structured options, Gemini-powered for everything else.
 */

// Fallback config for immediate out-of-the-box testing
const DEFAULT_CONFIG: IndustryConfig = {
  id: 'default-config',
  businessName: 'ConvertoBot Demo',
  industry: 'General Sales',
  questions: [
    { id: 'budget', questionText: 'What is your approximate budget for this?', type: 'text' },
    { id: 'timeline', questionText: 'When are you looking to make a decision?', type: 'multiple-choice', options: ['Immediately', 'Within a month', 'Just exploring'] }
  ],
  leadScoringRules: [
    { ruleId: 'high-intent', description: 'Immediate buyer', condition: 'timeline == "Immediately"', score: 'HIGH' }
  ],
  followUpMessages: [
    { stage: 1, delayHours: 24, message: 'Just checking in to see if you had any more questions!' }
  ],
  confirmationMessage: 'Thank you! A specialist will contact you shortly.'
};

export const FlowEngine = {
  handleInbound: async (phoneNumber: string, message: string) => {
    let configs = Storage.getConfigs();
    let config = configs.length > 0 ? configs[0] : DEFAULT_CONFIG;
    
    console.log(`[FlowEngine] Processing inbound from ${phoneNumber}: "${message}"`);

    // Record Inbound Message
    Storage.saveMessage({ phone_number: phoneNumber, role: 'user', content: message });

    let conversation = Storage.getConversation(phoneNumber);
    let lead = Storage.getLeads().find(l => l.phone_number === phoneNumber);

    // If human has taken over, don't auto-reply
    if (conversation?.current_state === 'HUMAN_TAKEOVER') {
      console.log(`[INFO] Manual mode active for ${phoneNumber}. Skipping AI response.`);
      return;
    }

    // Initial Greeting if first time
    if (!conversation) {
      await FlowEngine.initConversation(phoneNumber, config);
      return;
    }

    // AI BRAIN: Handle free text, objections, and qualification
    try {
      const history = Storage.getMessages(phoneNumber).map(m => ({
        role: m.role === 'user' ? 'user' as const : 'model' as const,
        message: m.content
      }));
      
      console.log(`[AI Brain] Thinking for ${phoneNumber}...`);
      const brainOutput = await conversationalSalesBrain({
        businessName: config.businessName,
        industry: config.industry,
        conversationHistory: history,
        userMessage: message,
        qualificationQuestions: config.questions.map((q: any) => ({ id: q.id, text: q.questionText })),
        alreadyCapturedData: lead?.answers || {},
      });

      console.log(`[AI Brain] Response: "${brainOutput.replyText}" | Intent: ${brainOutput.intentScore}`);

      // Update Lead Data
      if (!lead) lead = FlowEngine.createLead(phoneNumber, config.industry);
      
      lead.answers = { ...lead.answers, ...brainOutput.extractedData };
      lead.lead_score = brainOutput.intentScore;
      lead.last_message_at = new Date().toISOString();
      Storage.saveLead(lead);

      // Record and Send AI Response
      Storage.saveMessage({ phone_number: phoneNumber, role: 'model', content: brainOutput.replyText });
      await UnipileClient.sendMessage(phoneNumber, brainOutput.replyText);

      // State Management
      if (brainOutput.suggestedAction === 'HUMAN_TAKEOVER' || brainOutput.intentScore === 'HIGH') {
        await FlowEngine.setHumanTakeover(phoneNumber);
        console.log(`[ALERT] HIGH INTENT detected for ${phoneNumber}. Handing over to human.`);
      } else {
        Storage.saveConversation({
          phone_number: phoneNumber,
          current_state: 'AI_CHAT',
          last_updated: new Date().toISOString()
        });
      }

    } catch (error) {
      console.error('[FlowEngine] Error calling AI Brain:', error);
      const errorMsg = "I'm sorry, I'm having a bit of trouble processing that. A human representative will be with you shortly to assist.";
      await UnipileClient.sendMessage(phoneNumber, errorMsg);
      Storage.saveMessage({ phone_number: phoneNumber, role: 'model', content: errorMsg });
      await FlowEngine.setHumanTakeover(phoneNumber);
    }
  },

  initConversation: async (phoneNumber: string, config: IndustryConfig) => {
    const greeting = `Hi! Thanks for contacting ${config.businessName}. I'm your AI sales assistant. How can I help you today?`;
    await UnipileClient.sendMessage(phoneNumber, greeting);
    Storage.saveMessage({ phone_number: phoneNumber, role: 'model', content: greeting });
    Storage.saveConversation({
      phone_number: phoneNumber,
      current_state: 'START',
      last_updated: new Date().toISOString()
    });
    console.log(`[FlowEngine] Initialized conversation for ${phoneNumber}`);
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

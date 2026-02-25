
import { Storage, Lead, IndustryConfig } from './storage';
import { UnipileClient } from './unipile';
import { conversationalSalesBrain } from '@/ai/flows/conversational-sales-flow';

/**
 * @fileOverview Manages the hybrid logic of user interactions for Real Estate.
 * Enhanced with deep logging to fix "nothing happens" issues.
 */

const DEFAULT_CONFIG: IndustryConfig = {
  id: 'real-estate-config',
  businessName: 'Elite Realty Group',
  industry: 'Real Estate',
  questions: [
    { id: 'budget', questionText: 'What is your approximate budget range for a new home?', type: 'text' },
    { id: 'payment_type', questionText: 'Will this be a cash purchase or via a mortgage?', type: 'multiple-choice', options: ['Cash', 'Mortgage', 'Not sure yet'] },
    { id: 'timeline', questionText: 'When are you planning to move or invest?', type: 'multiple-choice', options: ['Immediately', '1-3 months', 'Just exploring'] }
  ],
  leadScoringRules: [
    { ruleId: 'hot-buyer', description: 'Immediate cash buyer', condition: 'timeline == "Immediately" AND payment_type == "Cash"', score: 'HIGH' },
    { ruleId: 'serious-mortgage', description: 'Ready mortgage buyer', condition: 'timeline == "Immediately" OR timeline == "1-3 months"', score: 'MEDIUM' }
  ],
  followUpMessages: [
    { stage: 1, delayHours: 24, message: 'Hi! Just checking in to see if you had any more questions about the properties we discussed?' },
    { stage: 2, delayHours: 72, message: 'We have some new listings that might fit your budget. Would you like to schedule a quick viewing?' }
  ],
  confirmationMessage: 'Excellent! I have noted your preferences. One of our agents will contact you shortly to schedule a viewing.'
};

export const FlowEngine = {
  handleInbound: async (phoneNumber: string, message: string) => {
    console.log(`[FlowEngine] Processing message for: ${phoneNumber}`);
    
    const configs = Storage.getConfigs();
    const config = configs.length > 0 ? configs[0] : DEFAULT_CONFIG;

    // Record Inbound Message
    Storage.saveMessage({ phone_number: phoneNumber, role: 'user', content: message });

    const conversation = Storage.getConversation(phoneNumber);
    let lead = Storage.getLeads().find(l => l.phone_number === phoneNumber);

    // Human Takeover check
    if (conversation?.current_state === 'HUMAN_TAKEOVER') {
      console.log(`[FlowEngine] MANUAL mode active. Bot will not respond.`);
      return;
    }

    // NEW CONVERSATION - Start Greeting
    if (!conversation) {
      console.log(`[FlowEngine] No previous conversation found. Initializing...`);
      await FlowEngine.initConversation(phoneNumber, config);
      return;
    }

    // AI BRAIN LOGIC
    try {
      const history = Storage.getMessages(phoneNumber).map(m => ({
        role: m.role === 'user' ? 'user' as const : 'model' as const,
        message: m.content
      }));
      
      console.log(`[AI Brain] Calling Gemini for: ${phoneNumber}`);
      const brainOutput = await conversationalSalesBrain({
        businessName: config.businessName,
        industry: config.industry,
        conversationHistory: history,
        userMessage: message,
        qualificationQuestions: config.questions.map((q: any) => ({ id: q.id, text: q.questionText })),
        alreadyCapturedData: lead?.answers || {},
      });

      console.log(`[AI Brain] Success. AI suggests: "${brainOutput.replyText}"`);

      // Update Lead Data
      if (!lead) lead = FlowEngine.createLead(phoneNumber, config.industry);
      lead.answers = { ...lead.answers, ...brainOutput.extractedData };
      lead.lead_score = brainOutput.intentScore;
      lead.last_message_at = new Date().toISOString();
      Storage.saveLead(lead);

      // Save and Send Reply
      Storage.saveMessage({ phone_number: phoneNumber, role: 'model', content: brainOutput.replyText });
      const sent = await UnipileClient.sendMessage(phoneNumber, brainOutput.replyText);
      
      if (!sent) {
        console.error(`[FlowEngine] Failed to send AI response to Unipile.`);
      }

      // State Update
      if (brainOutput.suggestedAction === 'HUMAN_TAKEOVER' || brainOutput.intentScore === 'HIGH') {
        console.log(`[FlowEngine] Switching to HUMAN_TAKEOVER due to high intent.`);
        await FlowEngine.setHumanTakeover(phoneNumber);
      } else {
        Storage.saveConversation({
          phone_number: phoneNumber,
          current_state: 'AI_CHAT',
          last_updated: new Date().toISOString()
        });
      }

    } catch (error: any) {
      console.error('[FlowEngine Critical Error]', error.message);
      const errorMsg = "I'm sorry, I'm having a bit of trouble processing that. An agent will be with you shortly.";
      await UnipileClient.sendMessage(phoneNumber, errorMsg);
      await FlowEngine.setHumanTakeover(phoneNumber);
    }
  },

  initConversation: async (phoneNumber: string, config: IndustryConfig) => {
    const greeting = `Hi! Thanks for contacting ${config.businessName}. I'm your AI property assistant. Are you looking to buy, sell, or schedule a viewing today?`;
    console.log(`[FlowEngine] Sending initial greeting to ${phoneNumber}`);
    const sent = await UnipileClient.sendMessage(phoneNumber, greeting);
    
    if (sent) {
      Storage.saveMessage({ phone_number: phoneNumber, role: 'model', content: greeting });
      Storage.saveConversation({
        phone_number: phoneNumber,
        current_state: 'START',
        last_updated: new Date().toISOString()
      });
    } else {
      console.error(`[FlowEngine] Initial greeting failed to send.`);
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

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { chatbotAPI } from '../services/api';
import { useToast } from '../contexts/ToastContext';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';

const fieldOrder = ['name', 'email', 'department', 'description', 'priority'];
const fieldPrompts = {
  name: 'What is your name?',
  email: 'What email should we use for this ticket?',
  department: 'Which department is impacted? (IT Operations, Finance, Engineering, HR, Marketing, General)',
  description: 'Please describe the issue in a few sentences.',
  priority: 'How urgent is this issue? (Low, Medium, High, Critical)',
};

export default function Chatbot() {
  const [messages, setMessages] = useState([
    { from: 'bot', text: 'Hello! I’m your AI assistant. I will collect a few details to create your ticket. What is your name?' },
  ]);
  const [fields, setFields] = useState({});
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [ticket, setTicket] = useState(null);
  const [botTyping, setBotTyping] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { toast } = useToast();

  const appendMessage = (message) => setMessages((prev) => [...prev, message]);
  const currentStep = fieldOrder.find((key) => !fields[key]);
  const promptText = currentStep ? fieldPrompts[currentStep] : 'Thanks! I have all the details and can create your ticket.';

  const createTicket = async (savedFields, conversation) => {
    try {
      const { data } = await chatbotAPI.createTicket({
        ...savedFields,
        conversationHistory: conversation.map((entry) => ({
          speaker: entry.from,
          message: entry.text,
          timestamp: entry.timestamp || new Date().toISOString(),
        })),
      });
      setTicket(data);
      appendMessage({ from: 'bot', text: `Ticket created successfully! Your ticket number is ${data.requestId}.` });
      toast({ title: 'Ticket created', description: `Ticket ${data.requestId} was opened successfully.`, variant: 'success' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create ticket.');
      appendMessage({ from: 'bot', text: 'There was an issue creating the ticket. Please try again.' });
    }
  };

  const handleSend = async (event) => {
    event.preventDefault();
    const text = input.trim();
    if (!text || loading || ticket) return;

    setError('');
    const userMessage = { from: 'user', text, timestamp: new Date().toISOString() };
    const conversation = [...messages, userMessage];
    appendMessage(userMessage);
    setInput('');
    setLoading(true);
    setBotTyping(true);

    try {
      const response = await chatbotAPI.sendMessage({ message: text, fields });
      const nextFields = response.data.fields || fields;
      const botMessage = {
        from: 'bot',
        text: response.data.nextQuestion || promptText,
        timestamp: new Date().toISOString(),
      };
      const conversationWithBot = [...conversation, botMessage];
      setFields(nextFields);
      appendMessage(botMessage);
      if (response.data.complete) {
        await createTicket(nextFields, conversationWithBot);
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to continue the conversation right now.';
      setError(msg);
      appendMessage({ from: 'bot', text: msg, timestamp: new Date().toISOString() });
    } finally {
      setLoading(false);
      setBotTyping(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold">AI Chatbot</h2>
        <p className="text-[var(--color-muted)]">Use the chatbot to open a ticket conversationally. The ticket will be created automatically and saved with a transcript.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Chatbot conversation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4 max-h-[520px] overflow-y-auto border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
            {messages.map((message, index) => (
              <div key={index} className={`${message.from === 'bot' ? 'rounded-lg bg-white p-4 text-slate-900 dark:bg-slate-800 dark:text-slate-100' : 'ml-auto rounded-lg bg-blue-600 p-4 text-white'} max-w-[90%]`}>
                <p className="text-sm">{message.text}</p>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{message.from === 'bot' ? 'AI Assistant' : 'You'}</p>
              </div>
            ))}
            {botTyping && <p className="text-sm text-slate-500">AI is typing...</p>}
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <form onSubmit={handleSend} className="mt-4 flex gap-3">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={ticket ? 'Ticket created. Start a new session from the dashboard.' : 'Type your answer here...'}
              disabled={loading || !!ticket}
            />
            <Button type="submit" disabled={loading || !input.trim() || !!ticket}>
              {loading ? 'Sending...' : ticket ? 'Done' : 'Send'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {ticket && (
        <Card>
          <CardHeader>
            <CardTitle>Ticket created</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-[var(--color-muted)]">Your ticket was generated from the chatbot conversation.</p>
            <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-950">
              <p className="font-semibold">{ticket.requestId}</p>
              <p className="text-lg font-bold">{ticket.title}</p>
              <p className="text-sm">Priority: {ticket.priority}</p>
              <p className="text-sm">Department: {ticket.department}</p>
              <p className="text-sm">Status: {ticket.status}</p>
            </div>
            <div className="flex gap-3">
              <Button onClick={() => navigate(`/requests/${ticket._id}`)}>View ticket</Button>
              <Button variant="outline" onClick={() => navigate('/requests')}>My Tickets</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

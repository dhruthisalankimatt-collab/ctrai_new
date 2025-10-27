import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Send, Bot, User, LogOut, LayoutDashboard, Printer, Droplet, Building2, Calendar, HelpCircle, AlertTriangle } from "lucide-react";

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  ticket?: any;
}

const Chat = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    checkUser();
    loadChatHistory();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate('/login');
    } else {
      setUser(user);
      // Add welcome message
      setMessages([{
        id: '0',
        role: 'assistant',
        content: `👋 Hi! I'm CTRAI, your campus assistant. How can I help you today?`,
        timestamp: new Date()
      }]);
    }
  };

  const loadChatHistory = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true })
      .limit(20);

    if (data && !error) {
      const historyMessages = data.map(msg => ({
        id: msg.id,
        role: msg.role as 'user' | 'assistant',
        content: msg.message,
        timestamp: new Date(msg.created_at)
      }));
      setMessages(prev => [...prev, ...historyMessages]);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleQuickAction = (action: string) => {
    const quickMessages: Record<string, string> = {
      printer: "The printer on floor 3 is not working",
      water: "Water can is empty in CSE block",
      room: "Need a free classroom for group study",
      appointment: "Book appointment with faculty",
      help: "What can you help me with?",
    };
    
    setInput(quickMessages[action] || '');
  };

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    // Add typing indicator
    const typingId = 'typing-' + Date.now();
    setMessages(prev => [...prev, {
      id: typingId,
      role: 'assistant',
      content: '...',
      timestamp: new Date()
    }]);

    try {
      const { data, error } = await supabase.functions.invoke('chat-ai', {
        body: { 
          message: input,
          userId: user.id
        }
      });

      // Remove typing indicator
      setMessages(prev => prev.filter(m => m.id !== typingId));

      if (error) throw error;

      const assistantMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: data.response,
        timestamp: new Date(),
        ticket: data.ticket
      };

      setMessages(prev => [...prev, assistantMessage]);

      if (data.ticket) {
        toast({
          title: "Ticket Created! ✅",
          description: `Ticket #${data.ticket.ticket_number} has been created.`,
        });
      }

    } catch (error: any) {
      console.error('Error sending message:', error);
      setMessages(prev => prev.filter(m => m.id !== typingId));
      
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="min-h-screen gradient-subtle">
      {/* Header */}
      <header className="border-b bg-card shadow-md sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center shadow-glow">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                CTRAI
              </h1>
              <p className="text-sm text-muted-foreground">Campus Assistant</p>
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button variant="outline" size="icon" onClick={() => navigate('/dashboard')}>
              <LayoutDashboard className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={handleLogout}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Chat Area */}
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        {/* Quick Actions */}
        <Card className="p-4 mb-6 shadow-lg">
          <p className="text-sm font-medium mb-3 text-muted-foreground">Quick Actions:</p>
          <div className="flex flex-wrap gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="gap-2 hover:bg-primary hover:text-primary-foreground transition-smooth"
              onClick={() => handleQuickAction('printer')}
            >
              <Printer className="w-4 h-4" />
              Report Issue
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="gap-2 hover:bg-secondary hover:text-secondary-foreground transition-smooth"
              onClick={() => handleQuickAction('water')}
            >
              <Droplet className="w-4 h-4" />
              Request Supply
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="gap-2 hover:bg-success hover:text-success-foreground transition-smooth"
              onClick={() => handleQuickAction('room')}
            >
              <Building2 className="w-4 h-4" />
              Find Room
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="gap-2 hover:bg-primary hover:text-primary-foreground transition-smooth"
              onClick={() => handleQuickAction('appointment')}
            >
              <Calendar className="w-4 h-4" />
              Book Appointment
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="gap-2"
              onClick={() => handleQuickAction('help')}
            >
              <HelpCircle className="w-4 h-4" />
              Help
            </Button>
          </div>
        </Card>

        {/* Messages */}
        <div className="space-y-4 mb-32">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 chat-message ${
                message.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {message.role === 'assistant' && (
                <Avatar className="w-10 h-10 gradient-primary shadow-glow flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </Avatar>
              )}
              
              <Card className={`p-4 max-w-[80%] shadow-md ${
                message.role === 'user' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-card'
              }`}>
                {message.content === '...' ? (
                  <div className="typing-indicator">
                    <div className="typing-dot"></div>
                    <div className="typing-dot"></div>
                    <div className="typing-dot"></div>
                  </div>
                ) : (
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                )}
                
                {message.ticket && (
                  <div className="mt-3 pt-3 border-t border-border/20">
                    <div className="flex items-center gap-2 text-xs">
                      <AlertTriangle className="w-3 h-3" />
                      <span className="font-medium">Ticket #{message.ticket.ticket_number}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs priority-${message.ticket.priority}`}>
                        {message.ticket.priority}
                      </span>
                    </div>
                  </div>
                )}
              </Card>

              {message.role === 'user' && (
                <Avatar className="w-10 h-10 bg-secondary flex items-center justify-center">
                  <User className="w-5 h-5 text-secondary-foreground" />
                </Avatar>
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <Card className="fixed bottom-4 left-4 right-4 mx-auto max-w-4xl p-4 shadow-lg">
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              disabled={isLoading}
              className="flex-1 text-base"
            />
            <Button 
              onClick={handleSendMessage}
              disabled={isLoading || !input.trim()}
              size="icon"
              className="gradient-primary shadow-glow"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Chat;
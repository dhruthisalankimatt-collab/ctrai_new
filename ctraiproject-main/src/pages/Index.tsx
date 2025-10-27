import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Bot, MessageSquare, BarChart3, Zap } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      navigate('/chat');
    }
  };

  return (
    <div className="min-h-screen gradient-hero">
      <div className="container mx-auto px-4 py-16">
        <div className="flex flex-col items-center justify-center text-center space-y-8">
          {/* Hero Section */}
          <div className="w-24 h-24 rounded-full gradient-primary flex items-center justify-center shadow-glow animate-in zoom-in duration-500">
            <Bot className="w-12 h-12 text-white" />
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold text-white animate-in slide-in-from-bottom-4 duration-700">
            CTRAI
          </h1>
          
          <p className="text-xl md:text-2xl text-white/90 max-w-2xl animate-in slide-in-from-bottom-6 duration-700 delay-100">
            Campus Triage & Resource AI
          </p>
          
          <p className="text-lg text-white/80 max-w-xl animate-in fade-in duration-700 delay-200">
            Your intelligent campus assistant for facility management, resource allocation, and instant support
          </p>

          <Button 
            onClick={() => navigate('/login')}
            size="lg"
            className="bg-white text-primary hover:bg-white/90 shadow-2xl text-lg px-8 py-6 animate-in zoom-in duration-700 delay-300"
          >
            Get Started
          </Button>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 w-full max-w-4xl">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 text-white animate-in slide-in-from-bottom-4 duration-700 delay-400">
              <MessageSquare className="w-10 h-10 mb-4 mx-auto" />
              <h3 className="text-xl font-bold mb-2">Smart Chat</h3>
              <p className="text-white/80">AI-powered assistant that understands your needs</p>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 text-white animate-in slide-in-from-bottom-4 duration-700 delay-500">
              <Zap className="w-10 h-10 mb-4 mx-auto" />
              <h3 className="text-xl font-bold mb-2">Instant Tickets</h3>
              <p className="text-white/80">Automated ticket creation and priority routing</p>
            </div>

            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 text-white animate-in slide-in-from-bottom-4 duration-700 delay-600">
              <BarChart3 className="w-10 h-10 mb-4 mx-auto" />
              <h3 className="text-xl font-bold mb-2">Real-time Tracking</h3>
              <p className="text-white/80">Monitor and manage all campus tickets</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;

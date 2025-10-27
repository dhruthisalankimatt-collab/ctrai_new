import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, CheckCircle, Clock, AlertCircle } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const Dashboard = () => {
  const [tickets, setTickets] = useState<any[]>([]);
  const [stats, setStats] = useState({ open: 0, acknowledged: 0, resolved: 0 });
  const [isStaff, setIsStaff] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    checkUserRole();
    loadTickets();
  }, []);

  const checkUserRole = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      navigate('/login');
      return;
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    setIsStaff(profile?.role === 'staff' || profile?.role === 'admin' || profile?.role === 'faculty');
  };

  const loadTickets = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    let query = supabase.from('tickets').select('*').order('created_at', { ascending: false });

    // If not staff, only show own tickets
    if (profile?.role === 'student') {
      query = query.eq('student_id', user.id);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error loading tickets:', error);
      toast({
        title: "Error",
        description: "Failed to load tickets",
        variant: "destructive",
      });
      return;
    }

    if (data) {
      setTickets(data);
      
      // Calculate stats
      setStats({
        open: data.filter(t => t.status === 'open').length,
        acknowledged: data.filter(t => t.status === 'acknowledged' || t.status === 'in_progress').length,
        resolved: data.filter(t => t.status === 'resolved' || t.status === 'closed').length,
      });
    }
  };

  const handleAcknowledge = async (ticketId: string) => {
    const { error } = await supabase
      .from('tickets')
      .update({ 
        status: 'acknowledged',
        acknowledged_at: new Date().toISOString()
      })
      .eq('id', ticketId);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to acknowledge ticket",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Success",
      description: "Ticket acknowledged",
    });
    
    loadTickets();
  };

  const handleResolve = async (ticketId: string) => {
    const { error } = await supabase
      .from('tickets')
      .update({ 
        status: 'resolved',
        resolved_at: new Date().toISOString()
      })
      .eq('id', ticketId);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to resolve ticket",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Success ✅",
      description: "Ticket marked as resolved",
    });
    
    loadTickets();
  };

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      low: 'bg-success text-success-foreground',
      medium: 'bg-secondary text-secondary-foreground',
      high: 'bg-destructive text-destructive-foreground',
      critical: 'bg-destructive text-destructive-foreground animate-pulse',
    };
    return colors[priority] || 'bg-muted';
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      open: 'bg-secondary text-secondary-foreground',
      acknowledged: 'bg-primary text-primary-foreground',
      in_progress: 'bg-primary text-primary-foreground',
      resolved: 'bg-success text-success-foreground',
      closed: 'bg-muted text-muted-foreground',
    };
    return colors[status] || 'bg-muted';
  };

  return (
    <div className="min-h-screen gradient-subtle">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Ticket Dashboard
            </h1>
            <p className="text-muted-foreground">
              {isStaff ? 'Manage all campus tickets' : 'View your tickets'}
            </p>
          </div>
          <Button onClick={() => navigate('/chat')} variant="outline" className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Chat
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6 shadow-lg">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center">
                <Clock className="w-6 h-6 text-secondary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Open Tickets</p>
                <p className="text-3xl font-bold">{stats.open}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 shadow-lg">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">In Progress</p>
                <p className="text-3xl font-bold">{stats.acknowledged}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 shadow-lg">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-success/20 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Resolved</p>
                <p className="text-3xl font-bold">{stats.resolved}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Tickets Table */}
        <Card className="shadow-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ticket #</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                {isStaff && <TableHead>Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {tickets.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={isStaff ? 7 : 6} className="text-center text-muted-foreground py-8">
                    No tickets found
                  </TableCell>
                </TableRow>
              ) : (
                tickets.map((ticket) => (
                  <TableRow key={ticket.id}>
                    <TableCell className="font-medium">{ticket.ticket_number}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {ticket.category.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-xs truncate">{ticket.description}</TableCell>
                    <TableCell>
                      <Badge className={getPriorityColor(ticket.priority)}>
                        {ticket.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(ticket.status)}>
                        {ticket.status.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(ticket.created_at).toLocaleDateString()}
                    </TableCell>
                    {isStaff && (
                      <TableCell>
                        <div className="flex gap-2">
                          {ticket.status === 'open' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleAcknowledge(ticket.id)}
                            >
                              Acknowledge
                            </Button>
                          )}
                          {(ticket.status === 'acknowledged' || ticket.status === 'in_progress') && (
                            <Button
                              size="sm"
                              onClick={() => handleResolve(ticket.id)}
                              className="bg-success hover:bg-success-light"
                            >
                              Resolve
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
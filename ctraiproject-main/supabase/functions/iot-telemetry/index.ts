import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { device_id, value, unit, status, floor, location, block, device_type } = await req.json();

    console.log('Received IoT telemetry:', { device_id, value, status, floor, location });

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Update device status
    const { error: deviceError } = await supabase
      .from('devices')
      .update({
        last_value: { value, unit, status },
        status: status === 'empty' || status === 'critical' ? 'critical' : 'ok',
        last_seen: new Date().toISOString()
      })
      .eq('device_id', device_id);

    if (deviceError) {
      console.error('Device update error:', deviceError);
    }

    // Auto-create ticket for critical water levels
    if ((status === 'empty' || status === 'low' || status === 'critical') && device_type === 'water_sensor') {
      console.log('Critical water level detected, creating auto-ticket');

      // Generate ticket number
      const { count } = await supabase
        .from('tickets')
        .select('*', { count: 'exact', head: true });
      
      const ticketNumber = `CTRAI-${String((count || 0) + 1).padStart(6, '0')}`;

      // Calculate priority based on status
      const priorityMap: Record<string, string> = {
        'critical': 'critical',
        'empty': 'high',
        'low': 'medium'
      };
      const priority = priorityMap[status] || 'medium';

      // Calculate SLA deadline
      const slaMinutes = {
        critical: 15,
        high: 30,
        medium: 120,
        low: 480
      }[priority] || 120;

      const slaDeadline = new Date(Date.now() + slaMinutes * 60 * 1000);

      // Create ticket
      const { data: ticket, error: ticketError } = await supabase
        .from('tickets')
        .insert({
          ticket_number: ticketNumber,
          category: 'supply_request',
          priority: priority,
          floor: floor,
          location: `${location} - Floor ${floor}`,
          description: `Water level ${status} detected by sensor ${device_id}. Immediate refill required.`,
          parsed_entities: {
            device_id,
            sensor_type: device_type,
            detected_status: status,
            value,
            unit,
            floor,
            block
          },
          confidence_score: 100,
          auto_created: true,
          sla_deadline: slaDeadline.toISOString(),
          status: 'open',
          student_name: 'IoT System',
          student_email: 'iot@dsatm.edu.in'
        })
        .select()
        .single();

      if (ticketError) {
        console.error('Ticket creation error:', ticketError);
        throw ticketError;
      }

      console.log('Auto-ticket created:', ticket);

      return new Response(
        JSON.stringify({
          success: true,
          message: 'Telemetry received and ticket auto-created',
          ticket_number: ticketNumber,
          priority,
          sla_minutes: slaMinutes
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Telemetry received and device updated'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error: any) {
    console.error('Error in iot-telemetry function:', error);
    return new Response(
      JSON.stringify({ error: error?.message || 'Unknown error occurred' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});

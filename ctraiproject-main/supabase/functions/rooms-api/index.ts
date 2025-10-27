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
    const url = new URL(req.url);
    const action = url.searchParams.get('action') || 'available';

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    if (action === 'available') {
      // Get available rooms
      const { data: rooms, error } = await supabase
        .from('rooms')
        .select('*')
        .eq('is_available', true)
        .order('block')
        .order('floor')
        .order('room_number');

      if (error) throw error;

      return new Response(
        JSON.stringify({ rooms }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      );
    }

    if (action === 'reserve' && req.method === 'POST') {
      const { room_id, student_id, student_name, purpose, start_time, end_time } = await req.json();

      // Create reservation
      const { data: reservation, error } = await supabase
        .from('room_reservations')
        .insert({
          room_id,
          student_id,
          student_name,
          reservation_date: new Date().toISOString().split('T')[0],
          start_time,
          end_time,
          purpose,
          status: 'active'
        })
        .select()
        .single();

      if (error) throw error;

      // Get room details
      const { data: room } = await supabase
        .from('rooms')
        .select('*')
        .eq('id', room_id)
        .single();

      return new Response(
        JSON.stringify({
          success: true,
          reservation,
          room,
          message: `🎉 Reserved! Room ${room?.room_number} (${room?.block} Block, Floor ${room?.floor}) is successfully reserved until ${end_time}.`
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Invalid action' }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error: any) {
    console.error('Error in rooms-api function:', error);
    return new Response(
      JSON.stringify({ error: error?.message || 'Unknown error occurred' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});

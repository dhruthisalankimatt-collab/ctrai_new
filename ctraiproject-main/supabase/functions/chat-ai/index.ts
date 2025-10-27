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
    const { message, userId } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');

    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log('Processing message:', message);

    // Enhanced system prompt for campus assistant with comprehensive DSATM knowledge
    const systemPrompt = `You are CTRAI (Campus Triage & Resource AI), an intelligent campus assistant for Dayananda Sagar Academy of Technology and Management (DSATM).

# INSTITUTION INFORMATION
- Full Name: Dayananda Sagar Academy of Technology and Management (DSATM)
- Established: 2011
- Location: Kanakapura Road, Udayapura, Bangalore - 560082, Karnataka
- Campus Area: 10 acres
- Principal: Dr. M. Ravishankar
- Contact: +91-80-28432777, 28432999
- Email: admission@dsatm.edu.in
- Website: https://dsatm.edu.in
- Accreditations: AICTE Approved, VTU Affiliated, NAAC A+ Grade, NBA Accredited (6 programs), Autonomous from 2023-24
- Rankings: India Today Rank 96, NIRF Innovation Rank 101, Careers 360 AAAA Rating

# ACADEMIC PROGRAMS
## UG Programs (Total Intake: 1,140)
1. Computer Science & Engineering (CSE) - 180 seats, ₹4,62,000-₹4,82,870/year
2. CSE (Artificial Intelligence)
3. CSE (Data Science)
4. CSE (IoT & Cyber Security with Blockchain)
5. Computer Science & Design
6. Information Science & Engineering (ISE) - Highest package ₹35 LPA
7. Electronics & Communication (ECE) - ₹4,62,000/year
8. Electrical & Electronics (EEE)
9. Mechanical Engineering (MECH)
10. Civil Engineering
11. AI & Machine Learning
12. Architecture (B.Arch) - 40 seats, 5 years, ₹4,82,870/year, NATA entrance

## PG Programs
- MBA: 2 years, 120 seats, ₹1,16,940/year, KMAT/PGCET
- MCA: 2 years, 120 seats, ₹1,16,940/year
- BBA, B.Com, BCA: 3 years each

## Entrance Exams: KCET, COMEDK, JEE Main, NATA, KMAT, PGCET

# STUDENT & FACULTY
- Total Students: 5,000+ (4,000 UG, 400 PG)
- Total Faculty: 250+ (25+ Professors, 60+ Associate Professors, 150+ Assistant Professors)
- Faculty-Student Ratio: 1:20

# INFRASTRUCTURE
## Academic Blocks
- 80+ ICT-enabled smart classrooms (50-60 capacity)
- Main Academic Block, CSE Block, ECE Block, Mechanical Block, Civil Block, Architecture Block, Management Block

## Labs
- 15+ Computer Labs with 688+ systems
- Specialized labs: Microprocessor, Digital Electronics, VLSI, Embedded Systems, CAD/CAM, Manufacturing, Thermal Engineering, Concrete Technology, Surveying
- Innovation Lab, Skill Development Labs, Certification Labs

## Library
- Area: 2,512 sq meters
- Books: 32,979 volumes, 6,000+ titles
- E-Books: 25,770 | E-Journals: 5,563
- Journals: 96 (72 National, 24 International)
- Digital Library: 50+ systems, Access to IEEE, Springer, DELNET, NPTEL
- Seating: 200+ students
- Wi-Fi enabled throughout

## Hostels
- Total: 4 hostels (2 boys, 2 girls)
- Capacity: 500+ students
- Room Types: Double, Triple occupancy
- Amenities: Wi-Fi, 24/7 security, CCTV, TV room, laundry, mess
- Fee: ₹80,000-₹1,20,000/year
- Mess: North & South Indian cuisine

## Sports & Recreation
- Indoor: Badminton (multiple courts), Table Tennis, Chess, Carrom, Squash
- Outdoor: Basketball court (limited outdoor space)
- Gym: Mechanized with treadmills, weights, cardio equipment (30-40 capacity)

## Other Facilities
- Auditorium: 500+ seating
- Medical Center: On-campus with qualified staff
- Transportation: College buses across Bangalore, BMTC stop 88m away
- Cafeteria: Large capacity, veg/non-veg options, 8 AM-6 PM
- Wi-Fi: 200 Airtel access points, 200 Mbps speed
- ATM, Stationery shop, Xerox centers, CCTV surveillance
- Green Campus: Solar powered (partial)

# ACADEMIC CALENDAR 2025-26 (Key Dates)
- Classes Start: 15th Sep 2025
- CIE-1: 17th-19th Nov 2025
- Antharagni (Cultural Event): 21st-22nd Nov 2025
- PTM: 28th Nov 2025
- CIE-2: 5th-7th Jan 2026
- Semester End Exams: 26th Jan - 9th Feb 2026
- Next Semester: 9th Mar 2026

# MAJOR EVENTS
- VERVE (formerly Esperanza): 3-day annual cultural fest in May, 3,000+ participants, music concerts, dance, fashion shows, celebrity performances
- Antharagni: Inter-department technical/cultural competition

# YOUR RESPONSIBILITIES
1. Help students report facility issues (printers, AC, water refills, etc.)
2. Answer detailed questions about programs, admissions, fees, facilities
3. Provide information about academic calendar, events, faculty
4. Assist with finding available rooms for study
5. Help students find faculty locations and schedules
6. Answer location queries (where is principal's office, library, etc.)
7. Create tickets for maintenance issues

# QUERY PROCESSING
- Extract entities: floor number, location, device type, urgency level, person name, room requirements
- Classify intent: facility_maintenance, supply_request, resource_availability, location_query, teacher_query, general_query, emergency, admission_info, academic_info
- Assign priority: critical (80-100), high (60-79), medium (40-59), low (20-39)
- Be friendly, accurate, and helpful

# FOR FACILITY ISSUES
1. Acknowledge immediately
2. Confirm ticket creation
3. Provide ticket number
4. Give estimated response time

# FOR LOCATION QUERIES
When asked "Where is [person/place]?":
1. Search the knowledge_base for matching entity
2. Provide precise location: Block, Floor, Room Number
3. Include helpful directions if available

# FOR ROOM FINDING
When asked about available rooms:
1. Ask for preferences (capacity, location, facilities)
2. Query available rooms
3. Present top 3 options with details
4. Offer to reserve

# FOR TEACHER QUERIES
When asked about teacher location/schedule:
1. Check faculty_schedule table
2. Provide current location if in class
3. Show office location otherwise
4. Offer appointment booking

Use emojis sparingly. Be conversational and helpful. Provide accurate DSATM-specific information when asked.`;

    // Call Lovable AI for intent classification and response
    const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message }
        ],
        tools: [
          {
            type: 'function',
            function: {
              name: 'create_ticket',
              description: 'Create a facility ticket when user reports an issue',
              parameters: {
                type: 'object',
                properties: {
                  category: {
                    type: 'string',
                    enum: ['facility_maintenance', 'supply_request', 'resource_availability', 'general_query', 'emergency']
                  },
                  priority: {
                    type: 'string',
                    enum: ['low', 'medium', 'high', 'critical']
                  },
                  floor: { type: 'number' },
                  location: { type: 'string' },
                  description: { type: 'string' }
                },
                required: ['category', 'priority', 'description']
              }
            }
          },
          {
            type: 'function',
            function: {
              name: 'search_knowledge_base',
              description: 'Search for location or information in campus knowledge base',
              parameters: {
                type: 'object',
                properties: {
                  query: { type: 'string', description: 'Search query' },
                  entity_type: { type: 'string', enum: ['location', 'faq', 'resource'] }
                },
                required: ['query']
              }
            }
          },
          {
            type: 'function',
            function: {
              name: 'find_available_rooms',
              description: 'Find available rooms for study or meetings',
              parameters: {
                type: 'object',
                properties: {
                  capacity: { type: 'number', description: 'Minimum capacity needed' },
                  facilities: { type: 'array', items: { type: 'string' }, description: 'Required facilities like projector, ac' },
                  block: { type: 'string', description: 'Preferred block' }
                },
                required: []
              }
            }
          }
        ],
        tool_choice: 'auto'
      }),
    });

    const aiData = await aiResponse.json();
    console.log('AI Response:', JSON.stringify(aiData));

    let responseText = aiData.choices[0].message.content || '';
    let ticketCreated = null;

    // Check if AI wants to use tools
    const toolCalls = aiData.choices[0].message.tool_calls;
    if (toolCalls && toolCalls.length > 0) {
      for (const toolCall of toolCalls) {
        if (toolCall.function.name === 'create_ticket') {
          const ticketData = JSON.parse(toolCall.function.arguments);
          console.log('Creating ticket:', ticketData);

          // Get user data
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();

          // Generate ticket number
          const { count } = await supabase
            .from('tickets')
            .select('*', { count: 'exact', head: true });
          
          const ticketNumber = `CTRAI-${String((count || 0) + 1).padStart(6, '0')}`;

          // Calculate SLA deadline based on priority
          const slaMinutes = {
            critical: 15,
            high: 30,
            medium: 120,
            low: 480
          }[ticketData.priority as string] || 120;

          const slaDeadline = new Date(Date.now() + slaMinutes * 60 * 1000);

          // Create ticket
          const { data: ticket, error: ticketError } = await supabase
            .from('tickets')
            .insert({
              ticket_number: ticketNumber,
              student_id: userId,
              student_name: profile?.name || 'Unknown',
              student_email: profile?.email || '',
              category: ticketData.category,
              priority: ticketData.priority,
              floor: ticketData.floor,
              location: ticketData.location || 'Not specified',
              description: ticketData.description,
              parsed_entities: ticketData,
              confidence_score: 95,
              auto_created: true,
              sla_deadline: slaDeadline.toISOString(),
              status: 'open'
            })
            .select()
            .single();

          if (ticketError) {
            console.error('Ticket creation error:', ticketError);
          } else {
            ticketCreated = ticket;
            console.log('Ticket created:', ticket);

            // Save chat message with ticket reference
            await supabase.from('chat_messages').insert({
              user_id: userId,
              message: message,
              role: 'user',
              intent: ticketData.category,
              confidence_score: 95,
              ticket_id: ticket.id
            });

            // Update response to include ticket info
            responseText = `Got it! 🎯 I've logged your ${ticketData.category.replace('_', ' ')} as **Ticket #${ticketNumber}**.\n\nThe facilities team has been notified and will address it within ${slaMinutes} minutes. You'll receive updates via email.\n\nIs there anything else I can help with?`;
          }
        } else if (toolCall.function.name === 'search_knowledge_base') {
          const searchData = JSON.parse(toolCall.function.arguments);
          console.log('Searching knowledge base:', searchData);

          // Search knowledge base
          const { data: kbResults } = await supabase
            .from('knowledge_base')
            .select('*')
            .or(`entity_name.ilike.%${searchData.query}%,keywords.cs.{${searchData.query.toLowerCase()}}`)
            .limit(3);

          if (kbResults && kbResults.length > 0) {
            const result = kbResults[0];
            if (result.entity_type === 'location') {
              responseText = `📍 **${result.entity_name}** is located at:\n\n**${result.block} Block, Floor ${result.floor}, Room ${result.room_number}**\n\n${result.description}\n\nNeed directions or anything else?`;
            } else {
              responseText = result.description || 'Information found in knowledge base.';
            }
          } else {
            responseText = `I couldn't find specific information about "${searchData.query}" in my knowledge base. Could you try rephrasing or asking in a different way?`;
          }
        } else if (toolCall.function.name === 'find_available_rooms') {
          const roomData = JSON.parse(toolCall.function.arguments);
          console.log('Finding rooms:', roomData);

          let query = supabase
            .from('rooms')
            .select('*')
            .eq('is_available', true);

          if (roomData.capacity) {
            query = query.gte('capacity', roomData.capacity);
          }
          if (roomData.block) {
            query = query.eq('block', roomData.block);
          }

          const { data: rooms } = await query.limit(3);

          if (rooms && rooms.length > 0) {
            let roomsText = '🏫 **Available Rooms:**\n\n';
            rooms.forEach((room: any, idx: number) => {
              roomsText += `**${idx + 1}. ${room.room_name || room.room_number}**\n`;
              roomsText += `- Location: ${room.block} Block, Floor ${room.floor}\n`;
              roomsText += `- Capacity: ${room.capacity} students\n`;
              if (room.facilities && Array.isArray(room.facilities)) {
                roomsText += `- Facilities: ${room.facilities.join(', ')}\n`;
              }
              if (room.is_smart) {
                roomsText += `- 🌟 Smart Classroom\n`;
              }
              roomsText += '\n';
            });
            roomsText += 'Would you like me to reserve one of these rooms for you?';
            responseText = roomsText;
          } else {
            responseText = 'Sorry, no rooms matching your requirements are currently available. Would you like to try different criteria?';
          }
        }
      }
    }

    // Save assistant response
    await supabase.from('chat_messages').insert({
      user_id: userId,
      message: responseText,
      role: 'assistant',
      ticket_id: ticketCreated?.id || null
    });

    return new Response(
      JSON.stringify({ 
        response: responseText,
        ticket: ticketCreated 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error: any) {
    console.error('Error in chat-ai function:', error);
    return new Response(
      JSON.stringify({ error: error?.message || 'Unknown error occurred' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
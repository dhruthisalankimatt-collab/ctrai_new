-- Create knowledge_base table for location/FAQ mapping
CREATE TABLE IF NOT EXISTS public.knowledge_base (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  entity_type VARCHAR(100) NOT NULL, -- 'location', 'faq', 'resource'
  entity_name VARCHAR(255) NOT NULL,
  block VARCHAR(100),
  floor INTEGER,
  room_number VARCHAR(50),
  description TEXT,
  keywords TEXT[], -- for search matching
  category VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create student_schedule table for class timetables
CREATE TABLE IF NOT EXISTS public.student_schedule (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL, -- 0=Sunday, 6=Saturday
  class_start_time TIME NOT NULL,
  class_end_time TIME NOT NULL,
  subject VARCHAR(255),
  room_number VARCHAR(50),
  block VARCHAR(100),
  floor INTEGER,
  faculty_name VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create rooms table for classroom management
CREATE TABLE IF NOT EXISTS public.rooms (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  room_number VARCHAR(50) NOT NULL UNIQUE,
  room_name VARCHAR(255),
  block VARCHAR(100) NOT NULL,
  floor INTEGER NOT NULL,
  capacity INTEGER DEFAULT 50,
  facilities JSONB DEFAULT '[]'::jsonb, -- ["projector", "ac", "whiteboard"]
  is_smart BOOLEAN DEFAULT false,
  is_available BOOLEAN DEFAULT true,
  current_occupancy INTEGER DEFAULT 0,
  sensor_id VARCHAR(100),
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create faculty_schedule table
CREATE TABLE IF NOT EXISTS public.faculty_schedule (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  faculty_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  faculty_name VARCHAR(255) NOT NULL,
  day_of_week INTEGER NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_available BOOLEAN DEFAULT true,
  location VARCHAR(255),
  subject VARCHAR(255),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create appointments table
CREATE TABLE IF NOT EXISTS public.appointments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  faculty_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  student_name VARCHAR(255),
  faculty_name VARCHAR(255),
  appointment_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  status VARCHAR(50) DEFAULT 'pending', -- pending, confirmed, completed, cancelled
  purpose TEXT,
  location VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create devices table for IoT sensor management
CREATE TABLE IF NOT EXISTS public.devices (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  device_id VARCHAR(100) NOT NULL UNIQUE,
  device_name VARCHAR(255) NOT NULL,
  device_type VARCHAR(100) NOT NULL, -- water_sensor, room_sensor, printer
  floor INTEGER,
  location VARCHAR(255),
  block VARCHAR(100),
  last_value JSONB,
  status VARCHAR(50) DEFAULT 'ok', -- ok, warning, critical, offline
  threshold_values JSONB,
  last_seen TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create room_reservations table
CREATE TABLE IF NOT EXISTS public.room_reservations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID REFERENCES public.rooms(id) ON DELETE CASCADE,
  student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  student_name VARCHAR(255),
  reservation_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  purpose TEXT,
  status VARCHAR(50) DEFAULT 'active', -- active, completed, cancelled
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all new tables
ALTER TABLE public.knowledge_base ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_schedule ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faculty_schedule ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_reservations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for knowledge_base (public read)
CREATE POLICY "Knowledge base is viewable by everyone" ON public.knowledge_base
  FOR SELECT USING (true);

-- RLS Policies for student_schedule
CREATE POLICY "Students can view their own schedule" ON public.student_schedule
  FOR SELECT USING (auth.uid() = student_id);

CREATE POLICY "Students can insert their own schedule" ON public.student_schedule
  FOR INSERT WITH CHECK (auth.uid() = student_id);

-- RLS Policies for rooms (public read)
CREATE POLICY "Rooms are viewable by everyone" ON public.rooms
  FOR SELECT USING (true);

CREATE POLICY "Staff can update rooms" ON public.rooms
  FOR UPDATE USING (EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role IN ('staff', 'admin', 'faculty')
  ));

-- RLS Policies for faculty_schedule (public read for availability)
CREATE POLICY "Faculty schedules are viewable by everyone" ON public.faculty_schedule
  FOR SELECT USING (true);

CREATE POLICY "Faculty can manage their own schedule" ON public.faculty_schedule
  FOR ALL USING (auth.uid() = faculty_id);

-- RLS Policies for appointments
CREATE POLICY "Students can view their own appointments" ON public.appointments
  FOR SELECT USING (auth.uid() = student_id);

CREATE POLICY "Faculty can view their appointments" ON public.appointments
  FOR SELECT USING (auth.uid() = faculty_id);

CREATE POLICY "Students can create appointments" ON public.appointments
  FOR INSERT WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Students can update their appointments" ON public.appointments
  FOR UPDATE USING (auth.uid() = student_id);

-- RLS Policies for devices (staff only)
CREATE POLICY "Staff can view devices" ON public.devices
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role IN ('staff', 'admin', 'faculty')
  ));

-- RLS Policies for room_reservations
CREATE POLICY "Students can view their own reservations" ON public.room_reservations
  FOR SELECT USING (auth.uid() = student_id);

CREATE POLICY "Students can create reservations" ON public.room_reservations
  FOR INSERT WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Staff can view all reservations" ON public.room_reservations
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role IN ('staff', 'admin', 'faculty')
  ));

-- Create triggers for updated_at columns
CREATE TRIGGER update_knowledge_base_updated_at
  BEFORE UPDATE ON public.knowledge_base
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_appointments_updated_at
  BEFORE UPDATE ON public.appointments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Insert sample knowledge base data for DSATM
INSERT INTO public.knowledge_base (entity_type, entity_name, block, floor, room_number, description, keywords, category) VALUES
  ('location', 'Principal Office', 'ADMIN', 0, '101', 'Principal Dr. M. Ravishankar office', ARRAY['principal', 'dr ravishankar', 'head'], 'administration'),
  ('location', 'CSE Department', 'CSE', 1, 'HOD Room', 'Computer Science Engineering Department Head office', ARRAY['cse', 'computer science', 'hod'], 'department'),
  ('location', 'ECE Department', 'ECE', 1, 'HOD Room', 'Electronics & Communication Department Head office', ARRAY['ece', 'electronics', 'hod'], 'department'),
  ('location', 'Library', 'LIBRARY', 0, 'Main Hall', 'Central Library - 32,979 books, 200+ seating', ARRAY['library', 'books', 'study'], 'facility'),
  ('location', 'Cafeteria', 'ADMIN', 0, 'Dining Hall', 'Main cafeteria - veg/non-veg, 8 AM-6 PM', ARRAY['cafeteria', 'food', 'mess', 'canteen'], 'facility'),
  ('location', 'Medical Center', 'ADMIN', 0, 'Medical Room', 'On-campus medical facility', ARRAY['medical', 'doctor', 'health', 'sick'], 'facility'),
  ('location', 'Gym', 'SPORTS', 1, 'Fitness Center', 'Mechanized gym - treadmills, weights, cardio (30-40 capacity)', ARRAY['gym', 'fitness', 'workout', 'exercise'], 'facility'),
  ('faq', 'College Timings', NULL, NULL, NULL, 'College hours: 8:00 AM - 6:00 PM on weekdays', ARRAY['timings', 'hours', 'time', 'schedule'], 'general'),
  ('faq', 'Contact', NULL, NULL, NULL, 'Phone: +91-80-28432777, Email: admission@dsatm.edu.in', ARRAY['contact', 'phone', 'email', 'call'], 'general');

-- Insert sample rooms data
INSERT INTO public.rooms (room_number, room_name, block, floor, capacity, facilities, is_smart, is_available) VALUES
  ('LH-101', 'Lecture Hall 101', 'CSE', 1, 60, '["projector", "ac", "whiteboard", "speakers"]'::jsonb, true, true),
  ('LH-102', 'Lecture Hall 102', 'CSE', 1, 60, '["projector", "ac", "whiteboard"]'::jsonb, true, true),
  ('LH-201', 'Lecture Hall 201', 'CSE', 2, 50, '["projector", "whiteboard"]'::jsonb, false, true),
  ('LH-204', 'Lecture Hall 204', 'LIBRARY', 2, 25, '["projector", "whiteboard"]'::jsonb, false, true),
  ('SH-301', 'Seminar Hall', 'ADMIN', 3, 100, '["projector", "ac", "mic", "speakers"]'::jsonb, true, true);

-- Insert sample devices
INSERT INTO public.devices (device_id, device_name, device_type, floor, location, block, status, threshold_values) VALUES
  ('esp32-floor1-water', 'Floor 1 Water Sensor', 'water_sensor', 1, 'CSE Block', 'CSE', 'ok', '{"low_threshold": 500, "critical_threshold": 200}'::jsonb),
  ('esp32-floor2-water', 'Floor 2 Water Sensor', 'water_sensor', 2, 'ECE Block', 'ECE', 'ok', '{"low_threshold": 500, "critical_threshold": 200}'::jsonb),
  ('esp32-floor3-water', 'Floor 3 Water Sensor', 'water_sensor', 3, 'Mechanical Block', 'MECH', 'ok', '{"low_threshold": 500, "critical_threshold": 200}'::jsonb);
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://dbznwsnteogovicllean.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRiem53c250ZW9nb3ZpY2xsZWFuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk3MDc3NzMsImV4cCI6MjA4NTI4Mzc3M30._6liw2kfW9MCwVrpq5QCGSodjzqAE2H7zDCwwx5CK2Y";

export const supabase = createClient(supabaseUrl, supabaseKey);

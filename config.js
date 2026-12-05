// Daybook settings. See SETUP.md.
// Copy these two values from Supabase → Project Settings → API Keys (and Data API for the URL).
// Both are meant to be public: your data is protected by sign-in and the database rules in supabase/schema.sql.
// Never put the "service_role" / "secret" key here.
// Leave them empty to use Daybook without sync (everything stays in this browser).
window.DAYBOOK_CONFIG = {
  supabaseUrl: '',      // e.g. 'https://abcdefghijklmnop.supabase.co'
  supabaseAnonKey: '',  // the "publishable" key (sb_publishable_…) or the legacy "anon" key (eyJ…)
  // loginDomain: 'example.net',  // only if Supabase refuses sign-in addresses (see SETUP.md)
};

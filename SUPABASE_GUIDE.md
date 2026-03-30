# Supabase Connection Guide - Omunafaalama™

This guide explains how to connect and use Supabase in the Farm Profit System™ project.

## Configuration Details

The project is configured to connect to the following Supabase instance:

- **Project URL:** `https://xvwjrblbsgsjluetyndy.supabase.co`
- **Publishable Key:** `sb_publishable_2EGaqWD3ZTI6uyOt34YkmA_dnYZqJIH`
- **Database Connection String:** `postgresql://postgres:[YOUR-PASSWORD]@db.xvwjrblbsgsjluetyndy.supabase.co:5432/postgres`

### Environment Variables

The credentials are stored in the `.env` file at the root of the project:

```env
VITE_SUPABASE_URL=https://xvwjrblbsgsjluetyndy.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_2EGaqWD3ZTI6uyOt34YkmA_dnYZqJIH
```

## Authentication & Security

The project now supports full user authentication. 

- **Login/Sign-up**: Click the "Sign In" button in the top bar.
- **Data Isolation**: Every user gets their own private farm record. This is enforced by Supabase Row Level Security (RLS).
- **Guest Mode**: If not signed in, data is saved only to your browser's LocalStorage. Sign in to sync it to the cloud.

### Database Schema

To set up your database, run the SQL script found in `supabase/schema.sql`:

```sql
-- This script creates the farms table and sets up RLS policies.
-- It can be found at /supabase/schema.sql
```

The Supabase client is initialized in `src/lib/supabase.js`. You can import it into any component or utility:

```javascript
import { supabase } from '../lib/supabase';

// Example: Fetching sales data
const fetchSales = async () => {
  const { data, error } = await supabase
    .from('sales')
    .select('*');
  
  if (error) {
    console.error('Error fetching sales:', error);
    return;
  }
  
  return data;
};
```

## Database Setup

To use the database, you may need to run the following SQL in the Supabase Dashboard SQL Editor to create initial tables (example schema):

```sql
-- Example table for Sales
CREATE TABLE sales (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  item_name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  payment_method TEXT,
  customer_name TEXT
);

-- Enable Row Level Security (RLS)
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;

-- Allow public read access (Modify as needed for your security requirements)
CREATE POLICY "Public read access" ON sales FOR SELECT USING (true);
```

## Authentication

Supabase Auth is ready to be used. You can implement sign-up, sign-in, and social login using the `supabase.auth` methods.

```javascript
// Example: Sign in with Email
const signIn = async (email, password) => {
  const { user, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
};
```

## Realtime Features

You can subscribe to real-time changes in your database:

```javascript
const salesSubscription = supabase
  .channel('public:sales')
  .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'sales' }, payload => {
    console.log('New sale inserted:', payload.new);
  })
  .subscribe();
```

---

For more detailed documentation, visit the [Supabase Docs](https://supabase.com/docs).

-- Add 'locality' column to customers table if it doesn't exist
ALTER TABLE customers ADD COLUMN IF NOT EXISTS locality text;

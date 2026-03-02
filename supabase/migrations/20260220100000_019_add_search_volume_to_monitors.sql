-- Migration 019: Add search_volume column to monitors table
-- This column is referenced by MonitorsPage, ProjectDetailPage, and ShareOfVoice
-- but was never added to the database schema.

ALTER TABLE monitors ADD COLUMN IF NOT EXISTS search_volume integer;

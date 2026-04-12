-- Add composite index on (latitude, longitude) for efficient location-based duplicate detection
CREATE INDEX IF NOT EXISTS "complaints_latitude_longitude_idx" ON "complaints"("latitude", "longitude");

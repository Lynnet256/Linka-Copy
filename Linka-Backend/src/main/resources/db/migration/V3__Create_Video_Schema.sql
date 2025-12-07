-- Create Video Schema Migration
-- Migration Version: V3
-- Description: Creates video storage and processing tables
-- Created: December 6, 2025

-- Create main videos table
CREATE TABLE videos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    visibility VARCHAR(20) DEFAULT 'public' CHECK (visibility IN ('public', 'private', 'unlisted')),
    thumbnail_url VARCHAR(500),
    video_url VARCHAR(500),
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    status VARCHAR(20) DEFAULT 'PROCESSING' CHECK (status IN ('PROCESSING', 'PROCESSED', 'FAILED', 'PUBLISHED')),
    metadata JSONB,
    CONSTRAINT videos_title_not_empty CHECK (length(trim(title)) > 0),
    CONSTRAINT videos_user_id_not_null CHECK (user_id IS NOT NULL)
);

-- Create video tags collection table
CREATE TABLE video_tags (
    video_id UUID NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    tag VARCHAR(50) NOT NULL,
    PRIMARY KEY (video_id, tag),
    CONSTRAINT video_tags_tag_not_empty CHECK (length(trim(tag)) > 0)
);

-- Create indexes for performance optimization
CREATE INDEX idx_videos_user_id ON videos(user_id);
CREATE INDEX idx_videos_status ON videos(status);
CREATE INDEX idx_videos_created_at ON videos(created_at DESC);
CREATE INDEX idx_videos_visibility ON videos(visibility);
CREATE INDEX idx_videos_status_visibility ON videos(status, visibility);
CREATE INDEX idx_video_tags_video_id ON video_tags(video_id);
CREATE INDEX idx_video_tags_tag ON video_tags(tag);

-- Create full-text search indexes for better search performance
CREATE INDEX idx_videos_title_search ON videos USING gin(to_tsvector('english', title));
CREATE INDEX idx_videos_description_search ON videos USING gin(to_tsvector('english', description));

-- Create composite indexes for common queries
CREATE INDEX idx_videos_user_status ON videos(user_id, status);
CREATE INDEX idx_videos_status_created_at ON videos(status, created_at DESC);

-- Add comments for documentation
COMMENT ON TABLE videos IS 'Main table for storing video metadata and processing information';
COMMENT ON TABLE video_tags IS 'Collection table for video tags with many-to-many relationship';
COMMENT ON COLUMN videos.metadata IS 'JSONB field storing video technical metadata (duration, resolution, codec, etc.)';
COMMENT ON COLUMN videos.visibility IS 'Video visibility settings: public, private, or unlisted';
COMMENT ON COLUMN videos.status IS 'Video processing status: PROCESSING, PROCESSED, FAILED, or PUBLISHED';

-- Insert sample data for development/testing (optional)
-- Uncomment the following lines if you want sample data

/*
INSERT INTO videos (id, title, description, visibility, user_id, status) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'Sample Video 1', 'A sample video for testing', 'public', 1, 'PUBLISHED'),
('550e8400-e29b-41d4-a716-446655440002', 'Sample Video 2', 'Another sample video', 'private', 1, 'PROCESSED');

INSERT INTO video_tags (video_id, tag) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'tutorial'),
('550e8400-e29b-41d4-a716-446655440001', 'java'),
('550e8400-e29b-41d4-a716-446655440002', 'demo');
*/

-- Create views for common queries (optional)
CREATE OR REPLACE VIEW videos_with_tags AS
SELECT 
    v.*,
    COALESCE(json_agg(DISTINCT vt.tag) FILTER (WHERE vt.tag IS NOT NULL), '[]'::json) as tags_array
FROM videos v
LEFT JOIN video_tags vt ON v.id = vt.video_id
GROUP BY v.id;

COMMENT ON VIEW videos_with_tags IS 'View providing videos with their associated tags as JSON array';

-- Rollback script (for emergency rollback if needed)
-- DROP VIEW IF EXISTS videos_with_tags;
-- DROP INDEX IF EXISTS idx_videos_status_created_at;
-- DROP INDEX IF EXISTS idx_videos_user_status;
-- DROP INDEX IF EXISTS idx_videos_description_search;
-- DROP INDEX IF EXISTS idx_videos_title_search;
-- DROP INDEX IF EXISTS idx_videos_status_visibility;
-- DROP INDEX IF EXISTS idx_videos_visibility;
-- DROP INDEX IF EXISTS idx_videos_status;
-- DROP INDEX IF EXISTS idx_videos_user_id;
-- DROP INDEX IF EXISTS idx_video_tags_tag;
-- DROP INDEX IF EXISTS idx_video_tags_video_id;
-- DROP TABLE IF EXISTS video_tags;
-- DROP TABLE IF EXISTS videos;
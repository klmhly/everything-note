-- Create storage bucket for artworks
INSERT INTO storage.buckets (id, name, public)
VALUES ('artworks', 'artworks', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'artworks' );

CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
WITH CHECK ( bucket_id = 'artworks' AND auth.role() = 'authenticated' );

CREATE POLICY "Users can update their own objects"
ON storage.objects FOR UPDATE
USING ( bucket_id = 'artworks' AND auth.uid() = owner );

CREATE POLICY "Users can delete their own objects"
ON storage.objects FOR DELETE
USING ( bucket_id = 'artworks' AND auth.uid() = owner );

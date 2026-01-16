-- 创建表
CREATE TABLE IF NOT EXISTS quick_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_quick_notes_user_id ON quick_notes(user_id);
CREATE INDEX IF NOT EXISTS idx_quick_notes_created_at ON quick_notes(created_at DESC);

-- 权限设置
ALTER TABLE quick_notes ENABLE ROW LEVEL SECURITY;
GRANT ALL PRIVILEGES ON quick_notes TO authenticated;
GRANT SELECT ON quick_notes TO anon;

CREATE POLICY "用户只能查看自己的快速记录" ON quick_notes
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "用户只能创建自己的快速记录" ON quick_notes
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "用户只能更新自己的快速记录" ON quick_notes
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "用户只能删除自己的快速记录" ON quick_notes
  FOR DELETE USING (auth.uid() = user_id);

-- 画画作品表 (artworks)
CREATE TABLE IF NOT EXISTS artworks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_artworks_user_id ON artworks(user_id);
CREATE INDEX IF NOT EXISTS idx_artworks_created_at ON artworks(created_at DESC);

-- 权限设置
ALTER TABLE artworks ENABLE ROW LEVEL SECURITY;
GRANT ALL PRIVILEGES ON artworks TO authenticated;
GRANT SELECT ON artworks TO anon;

CREATE POLICY "用户只能查看自己的作品" ON artworks
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "用户只能创建自己的作品" ON artworks
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "用户只能更新自己的作品" ON artworks
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "用户只能删除自己的作品" ON artworks
  FOR DELETE USING (auth.uid() = user_id);


-- 分组表 (groups)
CREATE TABLE IF NOT EXISTS groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  color VARCHAR(7) DEFAULT '#6B7280',
  sort_order INTEGER DEFAULT 0,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_groups_user_id ON groups(user_id);
CREATE INDEX IF NOT EXISTS idx_groups_sort_order ON groups(sort_order);

-- 权限设置
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
GRANT ALL PRIVILEGES ON groups TO authenticated;

CREATE POLICY "用户只能查看自己的分组" ON groups
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "用户只能创建自己的分组" ON groups
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "用户只能更新自己的分组" ON groups
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "用户只能删除自己的分组" ON groups
  FOR DELETE USING (auth.uid() = user_id);


-- 笔记表 (notes)
CREATE TABLE IF NOT EXISTS notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  content_html TEXT NOT NULL,
  group_id UUID REFERENCES groups(id) ON DELETE SET NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_notes_user_id ON notes(user_id);
CREATE INDEX IF NOT EXISTS idx_notes_group_id ON notes(group_id);
CREATE INDEX IF NOT EXISTS idx_notes_created_at ON notes(created_at DESC);

-- 权限设置
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
GRANT ALL PRIVILEGES ON notes TO authenticated;
GRANT SELECT ON notes TO anon;

CREATE POLICY "用户只能查看自己的笔记" ON notes
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "用户只能创建自己的笔记" ON notes
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "用户只能更新自己的笔记" ON notes
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "用户只能删除自己的笔记" ON notes
  FOR DELETE USING (auth.uid() = user_id);


-- 标签表 (tags)
CREATE TABLE IF NOT EXISTS tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(50) NOT NULL UNIQUE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_tags_user_id ON tags(user_id);
CREATE INDEX IF NOT EXISTS idx_tags_name ON tags(name);

-- 权限设置
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
GRANT ALL PRIVILEGES ON tags TO authenticated;

CREATE POLICY "用户只能查看自己的标签" ON tags
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "用户只能创建自己的标签" ON tags
  FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "用户只能更新自己的标签" ON tags
  FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "用户只能删除自己的标签" ON tags
  FOR DELETE USING (auth.uid() = user_id);


-- 笔记标签关联表
CREATE TABLE IF NOT EXISTS note_tags (
  note_id UUID REFERENCES notes(id) ON DELETE CASCADE,
  tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (note_id, tag_id)
);
ALTER TABLE note_tags ENABLE ROW LEVEL SECURITY;
GRANT ALL PRIVILEGES ON note_tags TO authenticated;
CREATE POLICY "用户管理自己的笔记标签" ON note_tags
  USING (EXISTS (SELECT 1 FROM notes WHERE id = note_tags.note_id AND user_id = auth.uid()));


-- 作品标签关联表
CREATE TABLE IF NOT EXISTS artwork_tags (
  artwork_id UUID REFERENCES artworks(id) ON DELETE CASCADE,
  tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (artwork_id, tag_id)
);
ALTER TABLE artwork_tags ENABLE ROW LEVEL SECURITY;
GRANT ALL PRIVILEGES ON artwork_tags TO authenticated;
CREATE POLICY "用户管理自己的作品标签" ON artwork_tags
  USING (EXISTS (SELECT 1 FROM artworks WHERE id = artwork_tags.artwork_id AND user_id = auth.uid()));


-- 快速记录标签关联表
CREATE TABLE IF NOT EXISTS quick_note_tags (
  quick_note_id UUID REFERENCES quick_notes(id) ON DELETE CASCADE,
  tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (quick_note_id, tag_id)
);
ALTER TABLE quick_note_tags ENABLE ROW LEVEL SECURITY;
GRANT ALL PRIVILEGES ON quick_note_tags TO authenticated;
CREATE POLICY "用户管理自己的快速记录标签" ON quick_note_tags
  USING (EXISTS (SELECT 1 FROM quick_notes WHERE id = quick_note_tags.quick_note_id AND user_id = auth.uid()));

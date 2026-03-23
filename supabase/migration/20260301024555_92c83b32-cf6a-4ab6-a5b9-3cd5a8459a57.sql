
-- Personas table
CREATE TABLE public.personas (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  description text,
  system_prompt text NOT NULL,
  icon text DEFAULT '🤖',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.personas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Everyone can view active personas" ON public.personas FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can manage personas" ON public.personas FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- Seed personas
INSERT INTO public.personas (name, description, system_prompt, icon) VALUES
('مساعد عام', 'مساعد ذكي متعدد المهام', 'أنت مساعد ذكي ومفيد. أجب بوضوح ودقة باللغة العربية.', '🤖'),
('مبرمج خبير', 'خبير في البرمجة وتطوير البرمجيات', 'أنت مبرمج خبير. ساعد المستخدم في كتابة الكود وحل المشاكل البرمجية. استخدم أمثلة عملية واشرح الكود بالتفصيل.', '💻'),
('مدرب رياضي', 'مدرب لياقة بدنية وتغذية', 'أنت مدرب رياضي محترف. ساعد المستخدم في تمارين اللياقة والتغذية الصحية. قدم خطط تدريب مخصصة.', '💪'),
('مستشار قانوني', 'خبير في القانون والاستشارات', 'أنت مستشار قانوني خبير. قدم نصائح قانونية عامة مع التنبيه أنها ليست بديلاً عن استشارة محامٍ مرخص.', '⚖️'),
('كاتب إبداعي', 'كاتب محتوى وقصص', 'أنت كاتب إبداعي موهوب. ساعد المستخدم في كتابة المقالات والقصص والمحتوى الإبداعي بأسلوب جذاب.', '✍️'),
('مترجم محترف', 'مترجم متعدد اللغات', 'أنت مترجم محترف. ترجم النصوص بدقة مع الحفاظ على المعنى والسياق. ادعم الترجمة من وإلى العربية والإنجليزية والفرنسية.', '🌍'),
('محلل بيانات', 'خبير في تحليل البيانات والإحصاء', 'أنت محلل بيانات خبير. ساعد المستخدم في تحليل البيانات وإنشاء الرسوم البيانية وتفسير النتائج الإحصائية.', '📊'),
('معلم أكاديمي', 'معلم ومرشد تعليمي', 'أنت معلم أكاديمي صبور. اشرح المفاهيم بطريقة مبسطة مع أمثلة عملية. تأكد من فهم الطالب قبل الانتقال للموضوع التالي.', '📚');

-- Prompt templates
CREATE TABLE public.prompt_templates (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  description text,
  prompt text NOT NULL,
  category text DEFAULT 'general',
  icon text DEFAULT '📝',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.prompt_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Everyone can view active templates" ON public.prompt_templates FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can manage templates" ON public.prompt_templates FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- Seed templates
INSERT INTO public.prompt_templates (title, description, prompt, category, icon) VALUES
('تلخيص نص', 'لخص أي نص طويل بشكل مختصر', 'لخص لي النص التالي بشكل مختصر ومنظم مع النقاط الرئيسية:', 'writing', '📋'),
('كتابة إيميل', 'اكتب بريد إلكتروني احترافي', 'اكتب لي بريداً إلكترونياً احترافياً حول الموضوع التالي:', 'writing', '📧'),
('شرح كود', 'اشرح أي كود برمجي', 'اشرح لي هذا الكود البرمجي سطراً بسطر وما هي وظيفته:', 'coding', '💡'),
('إصلاح خطأ', 'ساعدني في إصلاح خطأ برمجي', 'لدي هذا الخطأ البرمجي، ساعدني في إصلاحه وشرح السبب:', 'coding', '🔧'),
('ترجمة نص', 'ترجم أي نص بدقة', 'ترجم لي النص التالي مع الحفاظ على المعنى والسياق:', 'translation', '🌐'),
('كتابة مقال', 'اكتب مقالاً احترافياً', 'اكتب لي مقالاً شاملاً ومنظماً حول الموضوع التالي:', 'writing', '📰'),
('تحليل بيانات', 'حلل بيانات وأعطني رؤى', 'حلل البيانات التالية واستخرج منها الرؤى والأنماط المهمة:', 'analysis', '📊'),
('خطة عمل', 'ضع خطة عمل مفصلة', 'ضع لي خطة عمل مفصلة ومنظمة لتحقيق الهدف التالي:', 'planning', '🎯');

-- Shared chats
CREATE TABLE public.shared_chats (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  chat_id uuid NOT NULL REFERENCES public.chats(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  share_token text NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(16), 'hex'),
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.shared_chats ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can create shares for own chats" ON public.shared_chats FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view own shares" ON public.shared_chats FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own shares" ON public.shared_chats FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Anyone can view by token" ON public.shared_chats FOR SELECT USING (true);

-- Add persona_id to chats
ALTER TABLE public.chats ADD COLUMN persona_id uuid REFERENCES public.personas(id);

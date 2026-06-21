-- PROMEK OTOMASYON - SUPABASE / POSTGRESQL VERİTABANI ŞEMASI
-- Bu dosya Supabase SQL Editor üzerinde doğrudan çalıştırılabilir.

-- 1. Yetki ve Rol Tanımları
CREATE TABLE IF NOT EXISTS public.roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Varsayılan Rolleri Ekle
INSERT INTO public.roles (name, description) VALUES
('Yönetici', 'Sistem genelinde tam yetkiye sahip yönetici rolü.'),
('Mühendis', 'Proje çizimi, PLC yazılımı ve teknik detaylardan sorumlu mühendis.'),
('Teknisyen', 'Pano montajı ve saha kurulumundan sorumlu teknik personel.'),
('Satın Alma', 'Stok takibi ve malzeme tedariğinden sorumlu personel.')
ON CONFLICT (name) DO NOTHING;

-- 2. Yetki Matrisi Modülü (Permissions)
CREATE TABLE IF NOT EXISTS public.permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) NOT NULL UNIQUE, -- Örn: 'project:create', 'cost:view'
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Varsayılan Yetkileri Ekle
INSERT INTO public.permissions (code, name, description) VALUES
('dashboard:view', 'Gösterge Paneli Görüntüleme', 'Ana panel verilerini izleyebilir.'),
('project:create', 'Proje Oluşturma', 'Yeni proje/revizyon başlatabilir.'),
('project:edit', 'Proje Düzenleme', 'Mevcut projelerin durumlarını güncelleyebilir.'),
('cost:view', 'Maliyet Analizi Görüntüleme', 'Parça ve işçilik maliyet raporlarını görebilir.'),
('cost:edit', 'Maliyet Düzenleme', 'Marjları ve birim maliyetleri değiştirebilir.'),
('ai:consult', 'Yapay Zeka Yönlendirmeleri', 'AI tavsiye ve analizlerini alabilir.'),
('email:send', 'E-Posta Platformu', 'Sistem üzerinden e-posta gönderebilir.'),
('users:manage', 'Kullanıcı & Yetki Yönetimi', 'Kullanıcı ekleyebilir ve yetki matrisini değiştirebilir.'),
('settings:write', 'Sistem Ayarları', 'API anahtarları ve genel sistem parametrelerini düzenleyebilir.')
ON CONFLICT (code) DO NOTHING;

-- Rol-Yetki Eşleşme Tablosu
CREATE TABLE IF NOT EXISTS public.role_permissions (
    role_id UUID REFERENCES public.roles(id) ON DELETE CASCADE,
    permission_id UUID REFERENCES public.permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- 3. Kullanıcı Profilleri (Profiles - Supabase Auth ile Entegre)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role_id UUID REFERENCES public.roles(id),
    avatar_url TEXT,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Projeler Tablosu (Machine Retrofit / Panel Manufacturing)
CREATE TABLE IF NOT EXISTS public.projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    client_name VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'Tasarım' CHECK (status IN ('Tasarım', 'Montaj', 'Yazılım', 'Test', 'Devreye Alma', 'Tamamlandı')),
    estimated_cost NUMERIC(12, 2) DEFAULT 0.00,
    actual_cost NUMERIC(12, 2) DEFAULT 0.00,
    markup_percentage NUMERIC(5, 2) DEFAULT 20.00, -- Satış kar marjı
    start_date DATE,
    end_date DATE,
    technical_doc_url TEXT, -- EPLAN/CAD dosya linki
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Otomasyon Malzemeleri (Inventory / Materials Database)
CREATE TABLE IF NOT EXISTS public.materials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    part_number VARCHAR(100) NOT NULL UNIQUE,
    brand VARCHAR(100) NOT NULL, -- Beijer, Pilz, Veichi, Phoenix Contact, vb.
    name VARCHAR(255) NOT NULL,
    description TEXT,
    unit_price NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    currency VARCHAR(10) DEFAULT 'EUR',
    stock_qty INT DEFAULT 0,
    lead_time_weeks INT DEFAULT 2, -- Tedarik süresi
    alternative_part_id UUID REFERENCES public.materials(id), -- AI için yedek parça önerisi
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Projede Kullanılan Malzemeler (BOM)
CREATE TABLE IF NOT EXISTS public.project_materials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
    material_id UUID REFERENCES public.materials(id),
    qty_required INT NOT NULL DEFAULT 1,
    qty_used INT DEFAULT 0,
    ai_status VARCHAR(50) DEFAULT 'Uyumlu', -- 'Uyumlu', 'Stok Yetersiz', 'Alternatif Önerildi'
    ai_feedback TEXT, -- AI parça tavsiyesi
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. İşçilik ve Zaman Takip Tablosu (Labor Logs)
CREATE TABLE IF NOT EXISTS public.labor_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id),
    hours_logged NUMERIC(5, 2) NOT NULL,
    activity_description TEXT,
    logged_at DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. Yapay Zeka Yönlendirme ve Tavsiyeler (AI Insights & Notifications)
CREATE TABLE IF NOT EXISTS public.ai_insights (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
    category VARCHAR(50) CHECK (category IN ('Maliyet', 'Tedarik', 'Teknik Uyum', 'Kaynak Planlama')),
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    severity VARCHAR(20) DEFAULT 'bilgi' CHECK (severity IN ('bilgi', 'uyarı', 'kritik')),
    status VARCHAR(20) DEFAULT 'beklemede' CHECK (status IN ('beklemede', 'uygulandı', 'yoksayıldı')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 8. E-Posta Gönderim Platformu Kayıtları (Email Logs)
CREATE TABLE IF NOT EXISTS public.email_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient VARCHAR(255) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'beklemede' CHECK (status IN ('beklemede', 'gönderildi', 'hata')),
    error_message TEXT,
    sent_by UUID REFERENCES public.profiles(id),
    sent_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Varsayılan Malzeme Verilerini Ekle (Örnek Ürün Kataloğu)
INSERT INTO public.materials (part_number, brand, name, unit_price, currency, stock_qty, lead_time_weeks) VALUES
('X2-BASE-7', 'Beijer', 'X2 base HMI Panel - 7 inç TFT', 450.00, 'EUR', 15, 2),
('PNOZ-S4', 'Pilz', 'Safety Relay PNOZ s4 24VDC', 120.00, 'EUR', 8, 4),
('UK-5N', 'Phoenix Contact', 'Geçiş Klemensi Gri UK 5 N', 0.85, 'EUR', 1200, 1),
('V5-SERVO-0.75', 'Veichi', '0.75 kW Servo Motor ve Sürücü Seti', 380.00, 'EUR', 5, 3),
('FBS-24MCT', 'Fatek', 'FBs-24MCT Ana Ünite PLC', 180.00, 'EUR', 12, 2)
ON CONFLICT (part_number) DO NOTHING;

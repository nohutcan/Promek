# 🔌 Promek Otomasyon - Supabase Entegrasyon Kılavuzu

Bu kılavuz, Promek platformunu canlı Supabase veritabanına bağlamak için gerekli adımları açıklar.

---

## 🛠️ Adım 1: Supabase Projesi Oluşturma
1. [Supabase Console](https://supabase.com) adresine gidin ve oturum açın.
2. **"New Project"** butonuna tıklayarak yeni bir PostgreSQL veritabanı projesi başlatın.
3. Proje adını `Promek` olarak ayarlayın ve güvenli bir veritabanı şifresi belirleyin.

---

## 💾 Adım 2: Veritabanı Şemasını Yükleme
1. Supabase panelinde sol menüden **"SQL Editor"** sekmesine tıklayın.
2. **"New Query"** butonuna basarak boş bir SQL sayfası açın.
3. Proje ana dizinindeki [supabase_schema.sql](file:///Users/onuragca/Desktop/Code/Promek/supabase_schema.sql) dosyasının tüm içeriğini kopyalayıp SQL Editörüne yapıştırın.
4. **"Run"** butonuna basarak şemayı çalıştırın. Bu işlem;
   * Yetki matrisi (`roles`, `permissions`, `role_permissions`)
   * Kullanıcı profilleri (`profiles`)
   * Projeler (`projects`)
   * Otomasyon malzemeleri kataloğu (`materials` ve `project_materials`)
   * Zaman çizelgeleri (`labor_logs`)
   * Yapay Zeka aksiyonları (`ai_insights`)
   * E-posta logları (`email_logs`) tablolarını oluşturacak ve varsayılan örnek malzemeleri veritabanına ekleyecektir.

---

## 🔑 Adım 3: API Anahtarlarını Alıp Bağlantıyı Kurma
1. Supabase panelinde sol alt köşedeki ⚙️ **"Project Settings"** simgesine tıklayın.
2. **"API"** sekmesine gidin.
3. Buradaki;
   * **Project URL** (Örn: `https://xyzcompany.supabase.co`)
   * **anon / public key** (Örn: `eyJhbGciOi...`) değerlerini kopyalayın.
4. Promek Web Arayüzünü açın.
5. ⚙️ **"Ayarlar" > "Genel" (General)** sekmesine gidin.
6. Sayfanın en altındaki **"Supabase Canlı Veritabanı Entegrasyonu"** bölümüne kopyaladığınız değerleri yapıştırın.
7. **"Bağlantıyı Test Et ve Kaydet"** butonuna tıklayın.
8. Bağlantı doğrulandığında sayfa otomatik olarak yenilenecek ve veriler doğrudan Supabase veritabanınızdan okunmaya başlayacaktır!

---

## 💡 Senkronizasyon Detayları
* **Lokal Fallback (Yedekleme):** Eğer Supabase bilgileri girilmemişse veya bağlantı hatası oluşursa, platform otomatik olarak lokal mock veri moduna geri döner. Bu sayede sunumlarınız asla kesintiye uğramaz.
* **Veri Yükleme:** Supabase bağlı durumdayken, projeler, malzemeler ve AI yönlendirmeleri Supabase tablonuzdaki gerçek satırlardan yüklenir.

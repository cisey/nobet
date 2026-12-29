# Nöbet Çizelgesi

🌐 **Canlı site:** [https://cisey.github.io/nobet/](https://cisey.github.io/nobet/)

🗂️ **Diğer projeler:** [https://cisey.github.io/](https://cisey.github.io/)

Yedi nöbet düzeni için ücretsiz, Türkçe bir nöbet takvimi. Telefonda veya bilgisayarda tarayıcıdan açılır. Kurulum ve hesap gerekmez.

## Çizelge nasıl hazırlanır?

1. **Nöbet sistemi**ni seçip **İlk nöbet** tarihini gir. Takvim o tarihin ayından başlar.
2. **+ Sonraki ay** aynı sistemi ve sırayı otomatik sürdürür. Bu ay farklı çalışacaksan **Başlangıcı elle değiştir** seçeneğini aç. Fazla eklediğin son ayı kaldırabilirsin.
3. **Hesapla** düğmesine bas. Takvimi görsel olarak veya nöbet tarihlerini metin olarak kopyalayabilirsin. Görsel kopyalama tarayıcı desteği gerektirir. Sonucun altındaki **Diğer çıktı seçenekleri** bölümünden renkli A4 PDF veya CSV indirebilir veya takvimine aktarmak için `.ics` dosyası alabilirsin.

| Sistem | Çalışma / dinlenme | Nöbet başlangıcı |
| --- | --- | --- |
| 24/48 | 24 saat / 48 saat | 3 günde bir |
| 12/36 | 12 saat / 36 saat | 2 günde bir |
| 1 gündüz, 1 gece, 2 boş | Her nöbet 12 saat | 4 günlük döngü |
| 2 gündüz, 2 gece, 2 boş | Her nöbet 12 saat | 6 günlük döngü |
| 24/72 | 24 saat / 72 saat | 4 günde bir |
| 12/24 (1-1-1) | Her nöbet 12 saat | Gündüz, gece, boş şeklinde 3 günlük döngü |
| Çakma 12/36 | Her nöbet 12 saat | 5 gündüz, ardından 10 günde gün aşırı 5 gece; 15 günlük döngü |

Yedi düzenin tamamı **Nöbet sistemi** başlığının altında yer alır.

Takvim nöbetin **başladığı günü** gösterir. Karma düzenlerde **G** gündüz, **N** gece nöbeti demektir. İlk tarihi elle girerken döngüdeki yerini seç (ör. “2. gece”). Kesin vardiya saatleri ve izinler hesaplanmaz.

## Kayıt ve görünüm

- Önceden kaydedilmiş bir plan varsa korunur; yeni planlar otomatik kaydedilmez. **Her şeyi temizle** planı ve varsa cihazdaki kaydını kaldırır. **Geri al** ile sayfa açıkken önceki planına dönebilirsin. Tema değişmez.
- Başlıktaki ay/güneş düğmesiyle açık ve koyu tema arasında geçiş yapabilirsin. Seçili nöbet sistemi yumuşak vurgu, kalın yazı ve alt kenarla belirginleşir; hesaplanan nöbet sayısı kompakt bir satırda gösterilir. Takvim renkleri, hesaplamalar ve çıktı biçimleri korunur. Klavyeyle sistemler arasında geçerken odak seçilen sistemde kalır.
- Nöbet planı tarayıcıda hesaplanır; girdiğin tarihler bir sunucuya gönderilmez.

## Yerel kullanım

Depoyu indirip `index.html` dosyasını tarayıcıda açabilirsin. Görseli panoya kopyalamak için canlı siteyi veya yerel bir HTTP sunucusunu kullan.

```sh
node --test web/calendar.test.js
```

[Lisans: MIT](LICENSE)

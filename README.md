# Nöbet Çizelgesi

**Dil / Language:** [Türkçe](#tr) | [English](#en)

---

<a id="tr"></a>

## Türkçe

🌐 **Canlı site:** [https://cisey.github.io/nobet/](https://cisey.github.io/nobet/)

🗂️ **Diğer projeler:** [https://cisey.github.io/](https://cisey.github.io/)

Yedi nöbet düzeni için ücretsiz, Türkçe bir nöbet takvimi. Telefonda veya bilgisayarda tarayıcıdan açılır. Kurulum ve hesap gerekmez.

### Çizelge nasıl hazırlanır?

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

### Kayıt ve görünüm

- Önceden kaydedilmiş bir plan varsa korunur; yeni planlar otomatik kaydedilmez. **Her şeyi temizle** planı ve varsa cihazdaki kaydını kaldırır. **Geri al** ile sayfa açıkken önceki planına dönebilirsin. Tema değişmez.
- Başlıktaki ay/güneş düğmesiyle açık ve koyu tema arasında geçiş yapabilirsin. Seçili nöbet sistemi yumuşak vurgu, kalın yazı ve alt kenarla belirginleşir; hesaplanan nöbet sayısı kompakt bir satırda gösterilir. Takvim renkleri, hesaplamalar ve çıktı biçimleri korunur. Klavyeyle sistemler arasında geçerken odak seçilen sistemde kalır.
- Nöbet planı tarayıcıda hesaplanır; girdiğin tarihler bir sunucuya gönderilmez.

### Yerel kullanım

Depoyu indirip `index.html` dosyasını tarayıcıda açabilirsin. Görseli panoya kopyalamak için canlı siteyi veya yerel bir HTTP sunucusunu kullan.

```sh
node --test web/calendar.test.js
```

[Lisans: MIT](LICENSE)

---

<a id="en"></a>

## English

🌐 **Live site:** [https://cisey.github.io/nobet/](https://cisey.github.io/nobet/)

🗂️ **Other projects:** [https://cisey.github.io/](https://cisey.github.io/)

A free, Turkish-language duty calendar for seven shift patterns. Open it in a browser on a phone or computer. No installation or account required.

### How do you prepare a schedule?

1. Choose **Nöbet sistemi** (Shift pattern) and enter the **İlk nöbet** (First shift) date. The calendar starts with the month of that date.
2. **+ Sonraki ay** (Next month) continues the same pattern and sequence automatically. If your schedule differs that month, enable **Başlangıcı elle değiştir** (Change start manually). Remove an extra last month if needed.
3. Press **Hesapla** (Calculate). Copy the calendar as an image or the duty dates as text. Image copying requires browser support. From **Diğer çıktı seçenekleri** (Other export options) below the result, download a colour A4 PDF or CSV, or get an `.ics` file to import into your calendar.

| Pattern | Work / rest | Shift starts |
| --- | --- | --- |
| 24/48 | 24 hours / 48 hours | Every 3 days |
| 12/36 | 12 hours / 36 hours | Every 2 days |
| 1 day, 1 night, 2 off | Each shift 12 hours | 4-day cycle |
| 2 days, 2 nights, 2 off | Each shift 12 hours | 6-day cycle |
| 24/72 | 24 hours / 72 hours | Every 4 days |
| 12/24 (1-1-1) | Each shift 12 hours | 3-day cycle: day, night, off |
| Alternate 12/36 (Çakma 12/36) | Each shift 12 hours | 5 day shifts, then 5 alternate-night shifts over 10 days; 15-day cycle |

All seven patterns are listed under **Nöbet sistemi**.

The calendar shows the **day on which a shift starts**. In mixed patterns, **G** means day shift and **N** means night shift. When entering the first date manually, select the position in the cycle (e.g. “2. gece”, second night). Exact shift hours and leave are not calculated.

### Saving and display

- A previously saved plan is preserved, if present; new plans are not saved automatically. **Her şeyi temizle** (Clear everything) removes the plan and its saved copy on the device, if any. Use **Geri al** (Undo) to return to the previous plan while the page is open. The theme does not change.
- Use the moon/sun button by the title to switch between light and dark. The selected shift pattern stands out with a subtle highlight, bold label and bottom border; the calculated shift count is displayed in a compact line. Calendar colours, calculations and export formats are preserved. When moving between patterns with the keyboard, focus remains on the selected pattern.
- The duty plan is calculated in the browser; entered dates are not sent to a server.

### Local use

Download the repository and open `index.html` in a browser. To copy an image to the clipboard, use the live site or a local HTTP server.

```sh
node --test web/calendar.test.js
```

[License: MIT](LICENSE)

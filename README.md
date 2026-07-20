# Düğün Davetiyesi Sitesi

Next.js tabanlı, açılışta 3D hissi veren zarf sahnesi ve aşağı kaydırınca ortaya çıkan davetiye bölümlerine sahip bir davetiye sitesi.

## Geliştirme

```bash
npm install
npm run dev
```

Sonra tarayıcıda şu adresi aç:

```bash
http://localhost:3000
```

## Yayınlama

En kolay seçenek Vercel'dir.

1. Projeyi GitHub'a yükle.
2. Vercel'e bağla.
3. Environment variable gerekirse ekle.
4. `npm run build` ile yerel kontrol yap.

## Düzenlenecek yerler

- İsimler, tarih ve metinler: `src/data/wedding.ts`
- Ana deneyim ve animasyonlar: `src/components/invitation-site.tsx`
- Global tasarım sistemi: `src/app/globals.css`

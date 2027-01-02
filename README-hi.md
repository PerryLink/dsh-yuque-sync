<div align="center">

# dsh-yuque-sync

**DSH 0.4.x के लिए लोकल-फ़र्स्ट Yuque मिरर सिंक और base_sha256 ऑप्टिमिस्टिक-लॉक कॉन्फ़्लिक्ट सुरक्षा प्लगइन**

DSH 0.4.x · v0.1.2 · Local-First Mirror + Keyseam Ref · शून्य कॉन्फ़िगरेशन

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · **हिन्दी** · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-yuque-sync` (Cordis ID: `perrylink-yuque-sync`) `toc.json` अनुक्रम और Lake मेटाडेटा टिप्पणियों को सुरक्षित रखते हुए Yuque नॉलेज बेस का लोकल मिरर बनाए रखता है और त्वरित ऑफ़लाइन फुल-टेक्स्ट खोज देता है। पुश करते समय यह `base_sha256` ऑप्टिमिस्टिक लॉक और टोकन-बकेट दर सीमा लागू करता है, तथा रिमोट बदलाव मिलने पर ओवरराइट रोककर `.conflict.md` बनाता है।

## मुख्य विशेषताएँ

- **TOC और Lake मेटाडेटा संरक्षण**: पुल के दौरान `toc.json` और Lake मेटाडेटा टिप्पणियाँ सुरक्षित रहती हैं।
- **`base_sha256` ऑप्टिमिस्टिक-लॉक सुरक्षा**: रिमोट डाइवर्जेंस मिलने पर `conflict_blocked` लौटाकर अंधाधुंध ओवरराइट रोकता है।
- **नियंत्रित 3-वे कॉन्फ़्लिक्ट समाधान**: `keep_local`, `accept_remote` या `custom_content` से समाधान कर बेसलाइन हैश अपडेट करता है।
- **स्थायी टोकन-बकेट रेट लिमिटर**: `.tmp → rename` एटॉमिक राइट्स के साथ Yuque 429 थ्रॉटलिंग से बचाता है।

## टूल्स अवलोकन

| टूल | जोखिम स्तर | विवरण |
| --- | --- | --- |
| `yuque_pull_mirror` | R1 स्थानीय लेखन | TOC और Lake टिप्पणियों के साथ Yuque दस्तावेज़ स्थानीय मिरर में खींचता है और द्विपक्षीय संघर्ष पहचानता है |
| `yuque_search_local` | R0 स्थानीय केवल-पठन | स्थानीय Markdown मिरर में त्वरित ऑफ़लाइन फुल-टेक्स्ट खोज करता है |
| `yuque_diff_changes` | R0 स्थानीय केवल-पठन | `base_sha256` के आधार पर संशोधित स्थानीय फ़ाइलें और लंबित `.conflict.md` सूचीबद्ध करता है |
| `yuque_push_guarded` | R2 संरक्षित लेखन | `base_sha256` लॉक और रेट-लिमिट जाँच के साथ सुरक्षित पुश करता है; डाइवर्जेंस पर ओवरराइट रोकता है |
| `yuque_resolve_conflict` | R1 स्थानीय लेखन | `.conflict.md` संघर्ष हल करता है और बेसलाइन हैश रीफ़्रेश करता है |

## त्वरित इंस्टॉलेशन

आवश्यकताएँ: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-yuque-sync
```

## कॉन्फ़िगरेशन

यह प्लगइन शून्य-कॉन्फ़िगरेशन है और तुरंत उपयोग के लिए तैयार है। रिमोट Yuque API टोकन को `dsh-keyseam` के माध्यम से प्रबंधित करें।

## सुरक्षा और डेटा सीमाएँ

- **निष्पादन अलगाव**: `Plugin Local-Only Mirror + Keyseam Ref` — मिरर खोज, डिफ़ और संघर्ष समाधान स्थानीय स्तर पर होते हैं; बाहरी टोकन `dsh-keyseam` द्वारा प्रबंधित हैं।
- **एंड-टू-एंड डेटा सीमा**: `Egress: Unknown (Host-Managed)` — खोज परिणामों के अंश DSH होस्ट मॉडल एंडपॉइंट के अनुसार LLM कॉन्टेक्स्ट में जाते हैं।
- **सुरक्षा नियम**: कभी भी Force Push नहीं करता और कोई रिमोट दस्तावेज़ हटाने का टूल नहीं देता।

## दस्तावेज़ और लाइसेंस

- मार्केट विवरण (ZH): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- मार्केट विवरण (EN): [docs/MARKET-en.md](docs/MARKET-en.md)
- स्क्रीनशॉट स्टोरीबोर्ड: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- लाइसेंस: [LICENSE](LICENSE)

# dsh-laya

**"हां/नहीं, कौन-सा, कितना स्कोर" को एक स्थानीय फ़ॉरवर्ड पास में बदलें—संभावनाएं होस्ट पर लौटती हैं जबकि स्थिति आपकी मशीन पर ही रहती है।**

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm](https://img.shields.io/npm/v/dsh-laya?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-laya) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-laya/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-laya/actions/workflows/ci.yml) [![Stars](https://img.shields.io/github/stars/PerryLink/dsh-laya?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-laya/stargazers) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-laya?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-laya?ref=badge)

![DeepSeek Harness वेब UI में dsh-laya प्लगइन कार्ड](docs/assets/dsh-laya-plugins-card-2026-12-13.png)

*वास्तविक कैप्चर (2026-12-13): DeepSeek Harness वेब UI में `dsh-laya` प्लगइन कार्ड और कॉन्फ़िगरेशन स्थिति।*

## अवलोकन

`dsh-laya` Laya के टाइप्ड स्थानीय निर्णयों (`noul`, `choice`, `score`) को DeepSeek Harness के लिए प्रथम-श्रेणी Cordis सेवा `ctx.laya` और दो समवर्ती-सुरक्षित मॉडल टूल (`laya_ask`, `laya_plan`) के रूप में उपलब्ध कराता है। यह लूपबैक HTTP (डिफ़ॉल्ट `http://127.0.0.1:8787`) के माध्यम से स्थानीय Python `laya-mcp serve` साइडकार से संवाद करता है और कच्चे `state` को स्थानीय रखते हुए संरचित लेबल, कैलिब्रेटेड बैंड और स्केल स्कोर लौटाता है।

## त्वरित शुरुआत

1. Python `laya-mcp serve` साइडकार प्रारंभ करें (Python `>=3.10`, PyTorch, और ~650 MB चेकपॉइंट आवश्यक):

```sh
laya-mcp serve --host 127.0.0.1 --port 8787
```

2. अपने DeepSeek Harness प्रोफ़ाइल में `dsh-laya` इंस्टॉल करें:

```sh
dsh plugin --profile web add dsh-laya
```

3. प्रोफ़ाइल रीलोड करें और `state` व टाइप्ड प्रश्नों (`noul` / `choice` / `score`) के साथ `laya_ask` चलाएं, या किसी अन्य प्लगइन से `ctx.laya.ask(...)` कॉल करें।

## मुख्य क्षमताएं

- **तीन टाइप्ड स्थानीय निर्णय प्रिमिटिव**: `noul` (`no` / `uncertain` / `yes` बैंड), `choice` (एकल-लेबल चयन), और `score` (निरंतर स्केल स्थिति)।
- **प्रथम-श्रेणी Cordis सेवा (`ctx.laya`)**: अन्य प्लगइन के साथ संयोजन के लिए `ask`, `plan`, `health`, `capabilities`, `sidecarUrl`, और `loopback` उपलब्ध कराती है।
- **समवर्ती-सुरक्षित टूल**: `laya_ask` और `laya_plan` दोनों रीड-ओनली निर्णय टूल हैं जो समानांतर मल्टी-टूल टर्न के लिए सुरक्षित हैं।
- **लचीला साइडकार लाइफसाइकल**: `never` (केवल मौजूदा सर्वर से जुड़ना), `attach` (जांचकर पुन: उपयोग), और `spawn` (प्रबंधित चाइल्ड प्रोसेस) का समर्थन करता है।

## कार्यप्रणाली

![होस्ट से लूपबैक साइडकार तक dsh-laya डेटा प्रवाह](docs/assets/dsh-laya-flow-v5-light.svg)

जब मॉडल या कोई सहयोगी प्लगइन `laya_ask` या `ctx.laya.ask` कॉल करता है, तो `dsh-laya` `state` और टाइप्ड प्रश्नों को स्थानीय लूपबैक `laya-mcp serve` प्रक्रिया पर भेजता है। साइडकार एकल स्थानीय फ़ॉरवर्ड पास चलाता है और केवल लेबल, संभाव्यता बैंड, स्केल स्थिति और स्वास्थ्य स्थिति लौटाता है—`state` स्थानीय मशीन पर ही रहता है।

## कमांड, टूल और UI

| प्रविष्टि | प्रकार | विवरण |
| :--- | :--- | :--- |
| `laya_ask` | मॉडल टूल | स्थानीय `state` पर `noul`, `choice`, या `score` प्रश्नों का मूल्यांकन करता है |
| `laya_plan` | मॉडल टूल | उम्मीदवार क्रियाओं के बीच टाइप्ड स्थानीय निर्णय योजनाएं बनाता है |
| `ctx.laya` | Cordis सेवा | `ask`, `plan`, `health`, `capabilities`, `sidecarUrl`, और `loopback` प्रदान करती है |

## कॉन्फ़िगरेशन

सभी 6 कुंजियों के पूर्ण स्कीमा और सत्यापन नियमों के लिए [docs/configuration.md](docs/configuration.md) देखें।

| कुंजी | डिफ़ॉल्ट | विवरण |
| :--- | :--- | :--- |
| `sidecarUrl` | `http://127.0.0.1:8787` | स्थानीय `laya-mcp serve` HTTP एंडपॉइंट (डिफ़ॉल्ट लूपबैक) |
| `requestTimeoutMs` | `30000` | प्रति-अनुरोध HTTP टाइमआउट (मिलीसेकंड) |
| `lifecycle` | `never` | साइडकार प्रबंधन मोड: `never`, `attach`, या `spawn` |
| `spawnCommand` | `laya-mcp serve` | `lifecycle` के `spawn` होने पर साइडकार चलाने का कमांड |
| `spawnTimeoutMs` | `20000` | `spawn` मोड के लिए स्टार्टअप तैयारी टाइमआउट (मिलीसेकंड) |
| `logLevel` | `info` | प्लगइन लॉग विस्तार स्तर (`debug`, `info`, `warn`, `error`) |

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **घोषित क्षमता**: `network:egress` (`sidecarUrl` तक पहुंचने के लिए, डिफ़ॉल्ट लूपबैक `127.0.0.1`)।
- **केवल स्थानीय स्थिति**: लूपबैक लक्षित होने पर `state` होस्ट मशीन पर रहता है; `sidecarUrl` को दूरस्थ होस्ट पर इंगित करने के लिए अपनी परिवहन सुरक्षा और प्रमाणीकरण आवश्यक है।
- **व्यावहारिक सीमाएं**:
  - `noul` प्रश्नों के लिए **स्पष्ट `boundary` आवश्यक है** (बिना `boundary` सटीकता लगभग यादृच्छिक 40/40 गलत पर गिर जाती है; `boundary` के साथ बेंचमार्क 0.975–1.000 तक पहुंचते हैं)।
  - `confidence` वितरण एकाग्रता मापता है, सटीकता नहीं; `strict: true` कटे हुए इनपुट अस्वीकार करता है।
  - CPU फ़ॉलबैक `degraded` स्वास्थ्य रिपोर्ट करता है (RTX 5060 GPU संदर्भ समय: ~9.8s मॉडल लोड, 3 प्रश्नों के लिए ~411ms)।
  - स्वचालित भाषा पहचान `en`, `fr`, `de`, `es`, `pt`, `it`, और `nl` को कवर करती है।

## संगतता

<!-- automd:compat -->
DSH `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · साइडकार के लिए Python `>=3.10` + PyTorch (~650 MB चेकपॉइंट) आवश्यक · अंतिम सत्यापन `dsh-v0.4.0-alpha.1` (2026-12-24)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **7,335** (2026-09-21 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-09-21:2026-12-21/dsh-laya); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## एक्सटेंशन और उन्नत उपयोग

- सहयोगी प्लगइन से `ctx.inject(['laya'], ...)` के माध्यम से `ctx.laya` उपयोग करें और `ctx.laya.health()` पर स्थानीय रूटिंग नियंत्रित करें।
- फ़ॉरवर्ड-पास एन्कोडिंग लागत कम करने के लिए एक ही `state` साझा करने वाले कई प्रश्नों को एक `laya_ask` कॉल में बैच करें।

## सामान्य प्रश्न (FAQ)

- **`noul` खराब निर्णय क्यों देता है?** `noul` प्रश्नों में हमेशा स्पष्ट `boundary` स्ट्रिंग शामिल करें; इसे छोड़ने पर परिणाम लगभग यादृच्छिक हो जाते हैं।
- **प्लगइन `127.0.0.1:8787` तक क्यों नहीं पहुंच पा रहा?** सुनिश्चित करें कि उस पोर्ट पर `laya-mcp serve` चल रहा है, या वैध `spawnCommand` के साथ `lifecycle` को `spawn` सेट करें।
- **क्या यह GPU के बिना चलता है?** हां, CPU फ़ॉलबैक के माध्यम से, हालांकि स्वास्थ्य `degraded` रिपोर्ट होता है और विलंबता अधिक होती है।

## इकोसिस्टम और अंतरसंचालनीयता

`dsh-laya` PerryLink DSH प्लगइन परिवार का हिस्सा है और ट्राइएज, रूटिंग व समीक्षा प्लगइन के लिए स्थानीय टाइप्ड-निर्णय प्रिमिटिव प्रदान करता है। सभी 99 प्लगइन की सूची [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run check
```

लाइसेंस: [Apache-2.0](LICENSE)।

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-laya/stargazers) · [npm](https://www.npmjs.com/package/dsh-laya)
<!-- /automd:footer -->

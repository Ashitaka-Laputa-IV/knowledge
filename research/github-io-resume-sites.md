# GitHub.io 上的简历与个人主页：可复用模板与实例清单

## TL;DR

- 在 GitHub 上按 `github.io` + `resume` / `personal website` / `portfolio` 搜索，筛出 24 个仓库，其中 10 套可直接 fork 的模板、14 个真实个人主页/简历实例。
- 学术主页首选 `academicpages`（17.9k stars）；中文求职简历首选 `beyondlong/resume-builder` 或 `hijiangtao/resume` 的 LaTeX 源码；设计参考看 `bchiang7`、`varadbhogayata`、`rajaprerak`。
- 所有主页链接于 2026-12-04 实际请求验证，均可正常访问；`suddi.io` 自定义域名已被抢注，但 `suddi.github.io` 仍可用。

## 一、模板类（可直接 fork 改成自己的）

| 在线主页（点击直达） | 对应仓库 | Stars | 技术栈 | 定位 |
|---|---|---:|---|---|
| https://academicpages.github.io/ | `academicpages/academicpages.github.io` | 17,866 | Jekyll / SCSS | 学术个人主页，Publications、CV、Blog 最全 |
| https://resume-nation.github.io/ | `resume-nation/resume-nation.github.io` | 153 | JavaScript | 离线可用的渐进式简历生成器 |
| https://eternityspring.github.io/dist/ | `eternityspring/eternityspring.github.io` | 103 | Vue | 中文在线简历模板 |
| https://siyuanli.tech/ | `liaoyanqing666/liaoyanqing666.github.io` | 63 | HTML | 简洁 CV 模板，中英双语 |
| https://usman.id/ | `mohusman360/mohusman360.github.io` | 47 | Tailwind | 单页简历模板（站点现已扩展成个人博客） |
| https://beyondlong.github.io/resume-builder/ | `beyondlong/resume-builder` | 32 | TypeScript | 中文简历生成器：多模板、主题色、中英切换、打印 PDF |
| https://jakesresume.github.io/ | `jakesresume/jakesresume.github.io` | 7 | HTML | Jake's Resume 的网页版 |
| https://viperadnan.com/ | `viperadnan-git/viperadnan-git.github.io` | 6 | TypeScript | 极简「PDF 感」简历，JSON 配置 |
| https://xi-xiaoran.github.io/ | `xi-xiaoran/xi-xiaoran.github.io` | 5 | Jekyll | 学术/工业两用主页，YAML 驱动 |
| 无在线 demo | `rikurauhala/you.github.io` | 6 | TypeScript | 作品集模板，GitHub API 自动同步项目 |

## 二、个人主页与简历实例

| 在线主页（点击直达） | 对应仓库 | Stars | 技术栈 | 看点 |
|---|---|---:|---|---|
| https://hijiangtao.github.io/ | `hijiangtao/resume` | 3,792 | LaTeX | 中文简历 LaTeX 源码 + 博客，国内参考价值最高 |
| https://varadbhogayata.github.io/ | `varadbhogayata/varadbhogayata.github.io` | 1,543 | HTML/CSS/JS | 单页作品集，动效克制 |
| https://rajaprerak.github.io/ | `rajaprerak/rajaprerak.github.io` | 1,210 | HTML | 干净的作品集结构，常被拿来改 |
| https://www.jocs.me/ | `Jocs/jocs.github.io` | 966 | Astro | 博客 + 简历，中文作者 |
| https://bchiang7.github.io/ | `bchiang7/bchiang7.github.io` | 848 | Jekyll | Brittany Chiang，前端作品集经典款 |
| https://codebyte.re/ | `codebytere/codebytere.github.io` | 545 | JavaScript | 极简个人站 |
| https://yashitanamdeo.github.io/ | `yashitanamdeo/yashitanamdeo.github.io` | 467 | JavaScript | 学生向作品集 V1 |
| https://suddi.github.io/ | `suddi/suddi.github.io` | 284 | React + JSON Resume | JSON Resume 驱动的简历站；自定义域名 suddi.io 已被抢注，github.io 仍可用 |
| https://flynngao.github.io/ | `flynngao/flynngao.github.io` | 114 | HTML | 博客 + 交互式简历 |
| https://www.adityavsingh.com/ | `AVS1508/AVS1508.github.io` | 76 | React + Bootstrap | 经历、教育、项目、荣誉分区完整 |
| https://tranhuudat2004.github.io/ | `TranHuuDat2004/TranHuuDat2004.github.io` | 52 | HTML | 纯手写学生作品集 |
| https://mhrastegari.github.io/ | `mhrastegari/mhrastegari.github.io` | 21 | TypeScript | 现代构建链的作品集 + 简历 |
| https://bash.prithaj.dev/ | `prithajnath/prithajnath.github.io` | 17 | JavaScript | 命令行风格交互简历，形式最有创意 |
| https://hypertextassassin0273.github.io/ | `HypertextAssassin0273/HypertextAssassin0273.github.io` | 12 | SCSS / Hydejack | 基于 Hydejack Pro 的博客 + 作品集 + 简历 |

## 三、怎么继续找

GitHub 仓库搜索（不需要登录）：

- `github.io resume in:name,description`
- `github.io portfolio stars:>100`
- `topic:resume`
- `topic:personal-website`
- `cv github.io in:name,description`

筛选建议：先看 `homepage` 字段是否可访问，再看最近 `push` 时间——很多高 star 仓库已停止维护，模板能用但依赖过时。

## 参考

- GitHub Search API，查询时间 2026-12-04，star 数为当日快照，会持续漂移。
- 主页可达性：2026-12-04 逐条 HTTP 请求验证。

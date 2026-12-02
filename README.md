# MOMIJI狩 — 日本红枫全景逻辑图谱与锦秋风土记 (`MOMIJI ATLAS`)

Awwwards SOTM 级日本全境 **56 处名所与私藏穴场** 赏枫逻辑图谱、物候热力学推演与每日 `06:30 JST` 云端自动巡检系统。

## 云端部署与数据中枢

- **24/7 云端交互特刊 (GitHub Pages)**：`https://tabi-shiori.github.io/momiji-atlas/`
- **56 名所与穴场云端管理表 (Google Sheets)**：`https://docs.google.com/spreadsheets/d/1_8wKcO-zy-nSV_czhS9-UIDev8gJeeOOAv_R1pTVNbw/edit`
- **GitHub Actions 每日 06:30 JST 自动巡检**：[`.github/workflows/momiji-daily-sync.yml`](./.github/workflows/momiji-daily-sync.yml)

## 核心架构模块

1. **`[01 / 05] 錦秋四景 (Visual Archetypes)`**：额缘与床红叶、北国溪流与秘汤、高山三段红叶、幽玄水镜与夜枫四大空间母题一键联动罗盘。
2. **`[02 / 05] 56 名所与穴场选点罗盘`**：支持 10 旬时间轴推演（9月中旬 → 12月中旬）、今日巡检活跃筛选、**无自驾公共交通友好度**、**少台阶/长辈亲子友好度**、造园装置与立体观景载具多维交叉过滤。
3. **`[03 / 05] 名所 ⇄ 穴場 (28 组平替矩阵)`**：每一处拥挤名所均配备同源美学、低拥挤度的私藏穴场对偶方案。
4. **`[04 / 05] 海拔调节阀 B 计划推演器 & 24h 追光星图`**：基于 `100m 海拔 ≈ 2.5 天物候差` 自动生成暖秋推迟/寒潮早落原地切换方案，内置无三脚架追光时辰参数。
5. **`[05 / 05] 六卷深度风土志数字特刊`**：完整收录七重观赏维度、四套王牌路线、T-180 预约 SOP、8°C/5°C 花青素热力学及五大地域风土志。

## 运维命令

```bash
# 执行全国 28 道都府县红叶门户实时巡检 + 物候模型融合
python3 scripts/update_live_status.py

# 与 Google Sheets 云端总表双向同步（读取 live_override 并回写今日巡检状态）
python3 scripts/sync_gsheets.py

# 编译零外部依赖单文件 HTML 离线特刊
python3 scripts/export_artifact.py dist/momiji_atlas_awwwards.html
```
